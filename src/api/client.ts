import { baseUrl } from '@/config';
import {
  shouldEncrypt,
  shouldDecryptResponse,
  encrypt,
  decrypt,
  base64urlEncode,
} from '@/api/encryption';

const TOKEN_KEY = 'socialdeck_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = path.startsWith('http')
    ? path
    : `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const storedToken = getStoredToken();
  const authValue = storedToken && shouldEncrypt() ? base64urlEncode(storedToken) : storedToken;
  const headers: HeadersInit = {
    'X-Client': 'social-deck',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string>),
  };
  if (authValue) (headers as Record<string, string>)['Authorization'] = `Bearer ${authValue}`;

  let body = options.body;
  // FormData (file uploads) can't be JSON-stringified or encrypted — send as-is and let the
  // browser set the multipart Content-Type/boundary itself.
  if (shouldEncrypt() && !isFormData) {
    (headers as Record<string, string>)['x-payload-encrypted'] = 'true';
    if (body && typeof body === 'string') {
      body = JSON.stringify({ e: await encrypt(body) });
    }
  }

  const res = await fetch(url, { ...options, body, headers });
  let data = await res.json().catch(() => ({}));

  if (shouldDecryptResponse({ data }) && typeof (data as { e?: string }).e === 'string') {
    try {
      data = JSON.parse(await decrypt((data as { e: string }).e));
    } catch {
      throw new Error('Response decryption failed. Check VITE_ENCRYPTION_KEY.');
    }
  }

  if (!res.ok) {
    throw new Error((data as { message?: string }).message || res.statusText || 'Request failed');
  }
  return data as T;
}

export function apiUploadWithProgress<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
  method: 'POST' | 'PUT' = 'POST',
): Promise<T> {
  const url = path.startsWith('http')
    ? path
    : `${baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  const storedToken = getStoredToken();
  const authValue = storedToken && shouldEncrypt() ? base64urlEncode(storedToken) : storedToken;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.setRequestHeader('X-Client', 'social-deck');
    if (authValue) xhr.setRequestHeader('Authorization', `Bearer ${authValue}`);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = async () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        data = {};
      }
      if (shouldDecryptResponse({ data }) && typeof data.e === 'string') {
        try {
          data = JSON.parse(await decrypt(data.e));
        } catch {
          reject(new Error('Response decryption failed. Check VITE_ENCRYPTION_KEY.'));
          return;
        }
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new Error((data.message as string) || xhr.statusText || 'Upload failed'));
        return;
      }
      resolve(data as T);
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
}

export { TOKEN_KEY };
