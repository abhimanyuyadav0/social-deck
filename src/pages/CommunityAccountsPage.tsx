import { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'glintly-ui';
import { Users, Plus, CircleAlert } from 'lucide-react';
import { useConnections, useConnectCommunity } from '@/api/services/socialDeck';
import ConnectPanel, { ConnectCommunityModal } from '@/components/platform/ConnectPanel';
import { CommunityHelpModal } from '@/components/ConnectorHelpModals';

export default function CommunityAccountsPage() {
  const { data, isLoading } = useConnections();
  const connectCommunity = useConnectCommunity();
  const [showModal, setShowModal] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const accounts = (data?.data?.connections ?? []).filter(
    (c) => c.type === 'ttf_community' && c.status === 'connected',
  );

  const connectAnother = (developerKey: string) => {
    connectCommunity.mutate(
      { developerKey },
      {
        onSuccess: () => {
          toast.success('Community connected');
          setShowModal(false);
        },
        onError: (e: Error) => toast.error(e.message),
      },
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl space-y-6">
        <div className="sd-skeleton h-8 w-40" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="sd-skeleton h-20" />
          ))}
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return <ConnectPanel type="community" />;
  }

  return (
    <div className="max-w-6xl space-y-6">
      <ConnectCommunityModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={connectAnother}
        pending={connectCommunity.isPending}
      />
      <CommunityHelpModal open={showHelp} onClose={() => setShowHelp(false)} />

      <div>
        <h1 className="sd-display text-2xl font-bold flex items-center gap-1.5 text-[var(--sd-ink)]">
          Community
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="p-0.5 rounded-full text-amber-600 hover:bg-amber-50"
            aria-label="Community setup guide"
          >
            <CircleAlert className="w-4 h-4" />
          </button>
        </h1>
        <p className="text-sm text-[var(--sd-muted)] mt-0.5">
          Pick an account to manage, or connect another one.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {accounts.map((c) => (
          <Link
            key={c.id}
            to={`/community/${c.id}`}
            className="sd-card sd-card-link p-4 flex items-center gap-3.5"
          >
            <div className="sd-icon-badge w-11 h-11 bg-orange-50 text-orange-600 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[var(--sd-ink)] truncate">{c.name}</p>
              {(c.config?.ttfAuthorName || c.config?.ttfEmail) && (
                <p className="text-xs text-[var(--sd-muted)] truncate">
                  {c.config.ttfEmail || c.config.ttfAuthorName}
                </p>
              )}
            </div>
          </Link>
        ))}

        <button
          type="button"
          onClick={() => setShowModal(true)}
          disabled={connectCommunity.isPending}
          className="rounded-2xl border border-dashed border-[var(--sd-line)] bg-transparent p-4 flex items-center gap-3.5 text-[var(--sd-muted)] hover:border-purple-300 hover:text-purple-600 hover:bg-white transition-colors disabled:opacity-50"
        >
          <div className="sd-icon-badge w-11 h-11 bg-[var(--sd-surface-alt)] shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium">Connect another account</span>
        </button>
      </div>
    </div>
  );
}
