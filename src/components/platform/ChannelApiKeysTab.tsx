import { useState } from 'react';
import { toast } from 'glintly-ui';
import { Key, Plus, Trash2, Copy, Check, Terminal } from 'lucide-react';
import { baseUrl } from '@/config';
import type { PlatformType } from '@/components/platform/ConnectPanel';
import {
  type Connection,
  useChannelApiKeys,
  useCreateChannelApiKey,
  useRevokeChannelApiKey,
} from '@/api/services/socialDeck';

const SAMPLE_PREFIX: Record<PlatformType, string> = {
  youtube: 'sd_yt_your_channel_api_key',
  facebook: 'sd_fb_your_page_api_key',
  instagram: 'sd_ig_your_account_api_key',
  community: 'sd_cm_your_account_api_key',
  linkedin: 'sd_li_your_account_api_key',
};

function buildCurlExample(type: PlatformType, apiBase: string, sampleKey: string, ytBase: string) {
  if (type === 'youtube') {
    return `# 1. Get channel info & list calendar posts
curl -H "x-api-key: ${sampleKey}" "${ytBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${ytBase}/posts?month=2026-12"

# 2. Upload a local video file (with privacyStatus + optional publishAt)
curl -X POST "${ytBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -F "file=@./export.mp4" \\
  -F "title=My Video Title" \\
  -F "description=Video description" \\
  -F "tags=shorts,demo" \\
  -F "privacyStatus=private" \\
  -F "publishNow=true"

# 3. Fetch views, likes & comments analytics
curl -H "x-api-key: ${sampleKey}" "${ytBase}/analytics"`;
  }

  if (type === 'instagram') {
    return `# 1. Get channel info & list posts
curl -H "x-api-key: ${sampleKey}" "${apiBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${apiBase}/posts"

# 2. Publish an image post (Instagram requires an image or video)
curl -X POST "${apiBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"New Launch","content":"Check out our latest update!","images":["https://example.com/photo.jpg"],"publishNow":true}'`;
  }

  if (type === 'community') {
    return `# 1. Get channel info & list posts
curl -H "x-api-key: ${sampleKey}" "${apiBase}/channel"

# 2. Publish an article/post to Community
curl -X POST "${apiBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Build Log #1","content":"Full markdown post body","category":"Technology","tags":["ai","dev"],"publishNow":true}'`;
  }

  return `# 1. Get channel info & list posts
curl -H "x-api-key: ${sampleKey}" "${apiBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${apiBase}/posts"

# 2. Publish a post (text or with image URL / multipart file)
curl -X POST "${apiBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Announcement","content":"Sharing a quick update from our app!","publishNow":true}'`;
}

export default function ChannelApiKeysTab({
  connection,
  type,
}: {
  connection: Connection;
  type: PlatformType;
}) {
  const { data, isLoading } = useChannelApiKeys(connection.id);
  const createKey = useCreateChannelApiKey(connection.id);
  const revokeKey = useRevokeChannelApiKey(connection.id);

  const [name, setName] = useState('');
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const apiKeys = data?.data?.apiKeys ?? [];
  const channelApiBase = `${baseUrl.replace(/\/$/, '')}/social-deck/v1/channel`;
  const ytApiBase = `${baseUrl.replace(/\/$/, '')}/social-deck/v1/youtube`;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const label = name.trim() || 'External App';
    createKey.mutate(
      { name: label },
      {
        onSuccess: (res) => {
          setNewRawKey(res.data.rawKey);
          setName('');
          toast.success('Channel API key created');
        },
        onError: (err: Error) => toast.error(err.message),
      },
    );
  };

  const copyRawKey = () => {
    if (!newRawKey) return;
    navigator.clipboard.writeText(newRawKey);
    setCopiedKey(true);
    toast.success('API key copied');
    setTimeout(() => setCopiedKey(false), 1800);
  };

  const sampleKey = newRawKey || SAMPLE_PREFIX[type];
  const activeEndpointBase = type === 'youtube' ? ytApiBase : channelApiBase;

  return (
    <div className="space-y-6">
      <div className="sd-card p-5 space-y-4">
        <div>
          <h2 className="font-bold text-sm text-[var(--sd-ink)] flex items-center gap-2">
            <Key className="w-4 h-4 text-indigo-600" />
            Channel API Keys for {connection.name}
          </h2>
          <p className="text-xs text-[var(--sd-muted)] mt-1">
            Each key is scoped strictly to this connection. External apps or scripts can read, save, and publish posts to this channel using its API key.
          </p>
        </div>

        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Key label (e.g. Workbench, Automation)"
            className="flex-1 px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm"
          />
          <button
            type="submit"
            disabled={createKey.isPending}
            className="sd-btn sd-btn-primary px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            {createKey.isPending ? 'Creating…' : 'Create API Key'}
          </button>
        </form>

        {newRawKey && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-2">
            <p className="text-xs font-bold text-emerald-900">
              Save this API key now — it won&apos;t be displayed again:
            </p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-lg bg-white border border-emerald-200 text-xs font-mono text-emerald-950 break-all">
                {newRawKey}
              </code>
              <button
                type="button"
                onClick={copyRawKey}
                className="sd-btn sd-btn-secondary px-3 py-2 text-xs inline-flex items-center gap-1"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="sd-skeleton h-20" />
        ) : apiKeys.length === 0 ? (
          <p className="text-xs text-[var(--sd-muted)]">No API keys created for this channel yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl">
            {apiKeys.map((k) => (
              <div key={k.id} className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--sd-ink)]">{k.name}</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    {k.keyPrefix}••••••••
                    {k.lastUsedAt && (
                      <span className="font-sans ml-2">
                        · Last used {new Date(k.lastUsedAt).toLocaleString()}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={revokeKey.isPending}
                  onClick={() =>
                    revokeKey.mutate(k.id, {
                      onSuccess: () => toast.success('API key revoked'),
                      onError: (err: Error) => toast.error(err.message),
                    })
                  }
                  className="sd-btn sd-btn-ghost text-xs text-red-600 hover:bg-red-50 px-2.5 py-1.5 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Revoke
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* External API Quick Reference */}
      <div className="sd-card p-5 space-y-3">
        <h3 className="font-bold text-sm text-[var(--sd-ink)] flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-600" />
          External App Integration ({activeEndpointBase})
        </h3>
        <p className="text-xs text-[var(--sd-muted)]">
          Authenticate with header <code className="text-indigo-700">x-api-key: {sampleKey}</code> (or{' '}
          <code className="text-indigo-700">Authorization: Bearer ...</code>).
        </p>

        <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-[11px] overflow-x-auto leading-relaxed">
          {buildCurlExample(type, channelApiBase, sampleKey, ytApiBase)}
        </pre>
      </div>
    </div>
  );
}
