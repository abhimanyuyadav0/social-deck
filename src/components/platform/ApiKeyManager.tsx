import { useState } from 'react';
import { toast } from 'glintly-ui';
import { Key, Plus, Trash2, Copy, Check } from 'lucide-react';
import type { ChannelApiKey } from '@/api/services/socialDeck';

export default function ApiKeyManager({
  title,
  description,
  placeholder = 'Key label (e.g. Workbench, Automation)',
  emptyText = 'No API keys created yet.',
  apiKeys,
  isLoading,
  creating,
  revoking,
  onCreate,
  onRevoke,
  onRawKeyCreated,
}: {
  title: string;
  description: string;
  placeholder?: string;
  emptyText?: string;
  apiKeys: ChannelApiKey[];
  isLoading: boolean;
  creating: boolean;
  revoking: boolean;
  onCreate: (name: string) => Promise<{ rawKey: string }>;
  onRevoke: (keyId: string) => Promise<void>;
  onRawKeyCreated?: (rawKey: string) => void;
}) {
  const [name, setName] = useState('');
  const [newRawKey, setNewRawKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await onCreate(name.trim() || 'External App');
      setNewRawKey(res.rawKey);
      onRawKeyCreated?.(res.rawKey);
      setName('');
      toast.success('API key created');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const copyRawKey = () => {
    if (!newRawKey) return;
    navigator.clipboard.writeText(newRawKey);
    setCopiedKey(true);
    toast.success('API key copied');
    setTimeout(() => setCopiedKey(false), 1800);
  };

  return (
    <div className="sd-card p-5 space-y-4">
      <div>
        <h2 className="font-bold text-sm text-[var(--sd-ink)] flex items-center gap-2">
          <Key className="w-4 h-4 text-indigo-600" />
          {title}
        </h2>
        <p className="text-xs text-[var(--sd-muted)] mt-1">{description}</p>
      </div>

      <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm"
        />
        <button
          type="submit"
          disabled={creating}
          className="sd-btn sd-btn-primary px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          {creating ? 'Creating…' : 'Create API Key'}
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
        <p className="text-xs text-[var(--sd-muted)]">{emptyText}</p>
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
                disabled={revoking}
                onClick={async () => {
                  try {
                    await onRevoke(k.id);
                    toast.success('API key revoked');
                  } catch (err) {
                    toast.error((err as Error).message);
                  }
                }}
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
  );
}
