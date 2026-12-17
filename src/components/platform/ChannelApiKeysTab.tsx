import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ArrowRight } from 'lucide-react';
import { baseUrl } from '@/config';
import type { PlatformType } from '@/components/platform/ConnectPanel';
import {
  type Connection,
  useChannelApiKeys,
  useCreateChannelApiKey,
  useRevokeChannelApiKey,
} from '@/api/services/socialDeck';
import ApiKeyManager from '@/components/platform/ApiKeyManager';

const SAMPLE_PREFIX: Record<PlatformType, string> = {
  youtube: 'sd_yt_your_channel_api_key',
  facebook: 'sd_fb_your_page_api_key',
  instagram: 'sd_ig_your_account_api_key',
  community: 'sd_cm_your_account_api_key',
  linkedin: 'sd_li_your_account_api_key',
};

function buildCurlExample(type: PlatformType, apiBase: string, sampleKey: string, ytBase: string) {
  if (type === 'youtube') {
    return `# 1. Get channel info & list calendar posts (or newest-first paged)
curl -H "x-api-key: ${sampleKey}" "${ytBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${ytBase}/posts?order=newest&limit=20"
curl -H "x-api-key: ${sampleKey}" "${ytBase}/posts/POST_ID"

# 2. Upload a local video file (with privacyStatus + clientRef + optional publishAt)
curl -X POST "${ytBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -F "file=@./export.mp4" \\
  -F "title=My Video Title" \\
  -F "description=Video description" \\
  -F "tags=shorts,demo" \\
  -F "clientRef=ep-12" \\
  -F "privacyStatus=private" \\
  -F "publishNow=true"

# 3. Fetch views, likes & comments analytics
curl -H "x-api-key: ${sampleKey}" "${ytBase}/analytics"`;
  }

  if (type === 'instagram') {
    return `# 1. Get channel info, list newest posts & fetch insights
curl -H "x-api-key: ${sampleKey}" "${apiBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${apiBase}/posts?order=newest&limit=20"
curl -H "x-api-key: ${sampleKey}" "${apiBase}/analytics?days=30"

# 2. Publish an image post (Instagram requires an image or video)
curl -X POST "${apiBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"New Launch","content":"Check out our latest update!","images":["https://example.com/photo.jpg"],"clientRef":"launch-1","publishNow":true}'`;
  }

  if (type === 'community') {
    return `# 1. Get channel info & list newest posts
curl -H "x-api-key: ${sampleKey}" "${apiBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${apiBase}/posts?order=newest&limit=20"

# 2. Publish an article/post to Community
curl -X POST "${apiBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Build Log #1","content":"Full markdown post body","category":"Technology","tags":["ai","dev"],"clientRef":"log-1","publishNow":true}'`;
  }

  const fbAnalytics =
    type === 'facebook'
      ? `\ncurl -H "x-api-key: ${sampleKey}" "${apiBase}/analytics?days=30"`
      : '';

  return `# 1. Get channel info & list newest posts
curl -H "x-api-key: ${sampleKey}" "${apiBase}/channel"
curl -H "x-api-key: ${sampleKey}" "${apiBase}/posts?order=newest&limit=20"${fbAnalytics}

# 2. Publish a post (text or with image URL / multipart file)
curl -X POST "${apiBase}/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Announcement","content":"Sharing a quick update from our app!","clientRef":"post-1","publishNow":true}'`;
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
  const [rawKey, setRawKey] = useState<string | null>(null);

  const channelApiBase = `${baseUrl.replace(/\/$/, '')}/social-deck/v1/channel`;
  const ytApiBase = `${baseUrl.replace(/\/$/, '')}/social-deck/v1/youtube`;
  const sampleKey = rawKey || SAMPLE_PREFIX[type];
  const activeEndpointBase = type === 'youtube' ? ytApiBase : channelApiBase;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-indigo-950">
          Want <strong>one API key</strong> to manage &amp; publish across all your connected channels?
        </span>
        <Link
          to="/api-keys"
          className="font-semibold text-indigo-700 hover:underline inline-flex items-center gap-1"
        >
          Manage Master API Keys <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ApiKeyManager
        title={`Channel API Keys for ${connection.name}`}
        description="Each key is scoped strictly to this connection. External apps or scripts can read, save, and publish posts to this channel using its API key."
        emptyText="No API keys created for this channel yet."
        apiKeys={data?.data?.apiKeys ?? []}
        isLoading={isLoading}
        creating={createKey.isPending}
        revoking={revokeKey.isPending}
        onCreate={async (name) => {
          const res = await createKey.mutateAsync({ name });
          return { rawKey: res.data.rawKey };
        }}
        onRevoke={async (keyId) => {
          await revokeKey.mutateAsync(keyId);
        }}
        onRawKeyCreated={setRawKey}
      />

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
