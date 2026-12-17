import { useState } from 'react';
import { Terminal, Share2, Copy, Check } from 'lucide-react';
import { toast } from 'glintly-ui';
import { baseUrl } from '@/config';
import {
  useConnections,
  useAccountApiKeys,
  useCreateAccountApiKey,
  useRevokeAccountApiKey,
} from '@/api/services/socialDeck';
import ApiKeyManager from '@/components/platform/ApiKeyManager';

export default function ApiKeysPage() {
  const { data: connData } = useConnections();
  const { data: keysData, isLoading } = useAccountApiKeys();
  const createKey = useCreateAccountApiKey();
  const revokeKey = useRevokeAccountApiKey();

  const [rawKey, setRawKey] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const connected = (connData?.data?.connections ?? []).filter(
    (c) => c.status === 'connected' && c.type !== 'google_business',
  );

  const v1Base = `${baseUrl.replace(/\/$/, '')}/social-deck/v1`;
  const sampleKey = rawKey || 'sd_all_your_master_api_key';
  const sampleConnId = connected[0]?.id || 'CONNECTION_ID';

  const copyId = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success('Connection ID copied');
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="sd-display text-2xl font-bold text-[var(--sd-ink)]">
          Master API Keys (All Channels)
        </h1>
        <p className="text-sm text-[var(--sd-muted)] mt-1">
          Create a single <code className="text-indigo-700">sd_all_...</code> API key to discover all connected channels and publish or schedule to any of them from external apps.
        </p>
      </div>

      <ApiKeyManager
        title="Account-Wide Master API Keys"
        description="One key works across all your connected Facebook Pages, Instagram accounts, YouTube channels, Community accounts, and LinkedIn profiles."
        placeholder="App label (e.g. Workbench, Automation Server)"
        emptyText="No Master API keys created yet."
        apiKeys={keysData?.data?.apiKeys ?? []}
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

      {/* Connected Channels Discovery Preview */}
      <div className="sd-card p-5 space-y-3">
        <h2 className="font-bold text-sm text-[var(--sd-ink)] flex items-center gap-2">
          <Share2 className="w-4 h-4 text-purple-600" />
          Connected Channels ({connected.length})
        </h2>
        <p className="text-xs text-[var(--sd-muted)]">
          External apps fetch this list dynamically via <code className="text-indigo-700">GET {v1Base}/connections</code>.
        </p>
        {connected.length === 0 ? (
          <p className="text-xs text-slate-400">No publishing channels connected yet.</p>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl">
            {connected.map((c) => (
              <div key={c.id} className="p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--sd-ink)] truncate">{c.name}</p>
                  <p className="text-xs text-slate-500 font-mono mt-0.5 truncate">
                    type: {c.type} · id: {c.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyId(c.id)}
                  className="sd-btn sd-btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1 shrink-0"
                >
                  {copiedId === c.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedId === c.id ? 'Copied' : 'Copy ID'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Reference */}
      <div className="sd-card p-5 space-y-3">
        <h3 className="font-bold text-sm text-[var(--sd-ink)] flex items-center gap-2">
          <Terminal className="w-4 h-4 text-slate-600" />
          Quick Start with Master Key ({v1Base})
        </h3>
        <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-[11px] overflow-x-auto leading-relaxed">
{`# 1. Discover all connected Facebook Pages, Instagram accounts, YouTube channels, etc.
curl -H "x-api-key: ${sampleKey}" "${v1Base}/connections"

# 2. List posts newest-first with cursor paging (or filter by ?connectionId=..., ?clientRef=...)
curl -H "x-api-key: ${sampleKey}" "${v1Base}/channel/posts?order=newest&limit=20"
curl -H "x-api-key: ${sampleKey}" "${v1Base}/channel/posts/POST_ID"

# 3. Publish or schedule to a specific channel (pass connectionId, optional clientRef)
curl -X POST "${v1Base}/channel/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -H "Content-Type: application/json" \\
  -d '{"connectionId":"${sampleConnId}","title":"Update","content":"Hello from external app!","clientRef":"app-post-1","publishNow":true}'

# 4. Upload to a YouTube channel (also works on /v1/youtube/* with ?connectionId= or -F connectionId=...)
curl -X POST "${v1Base}/youtube/posts" \\
  -H "x-api-key: ${sampleKey}" \\
  -F "connectionId=${sampleConnId}" \\
  -F "file=@./export.mp4" \\
  -F "title=My Video" \\
  -F "clientRef=yt-ep-1" \\
  -F "privacyStatus=private" \\
  -F "publishNow=true"

# 5. Fetch analytics: YouTube (/v1/youtube/analytics) or Facebook/Instagram (/v1/channel/analytics)
curl -H "x-api-key: ${sampleKey}" "${v1Base}/youtube/analytics?connectionId=${sampleConnId}"
curl -H "x-api-key: ${sampleKey}" "${v1Base}/channel/analytics?connectionId=${sampleConnId}&days=30"`}
        </pre>
      </div>
    </div>
  );
}
