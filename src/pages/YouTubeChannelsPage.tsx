import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'glintly-ui';
import { Youtube, Plus, CircleAlert } from 'lucide-react';
import { useConnections, useStartYouTubeConnect } from '@/api/services/socialDeck';
import ConnectPanel from '@/components/platform/ConnectPanel';
import { YouTubeHelpModal } from '@/components/ConnectorHelpModals';

export default function YouTubeChannelsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isLoading } = useConnections();
  const startYouTube = useStartYouTubeConnect();
  const [showHelp, setShowHelp] = useState(false);

  const channels = (data?.data?.connections ?? []).filter(
    (c) => c.type === 'youtube' && c.status === 'connected',
  );

  // When there are zero channels, <ConnectPanel> renders below and owns this same query param
  // itself — skip here so a failed first-ever connect attempt doesn't double-toast.
  useEffect(() => {
    const status = searchParams.get('youtube');
    if (!status || channels.length === 0) return;
    if (status === 'connected') {
      toast.success('YouTube connected');
    } else if (status === 'error') {
      toast.error(searchParams.get('message') || 'YouTube connect failed');
    }
    const next = new URLSearchParams(searchParams);
    next.delete('youtube');
    next.delete('message');
    setSearchParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setSearchParams, channels.length]);

  const connectAnother = () => {
    startYouTube.mutate(undefined, {
      onSuccess: (res) => {
        const url = res?.data?.url;
        if (!url) {
          toast.error('No YouTube authorize URL returned');
          return;
        }
        window.location.href = url;
      },
      onError: (e: Error) => toast.error(e.message),
    });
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

  if (channels.length === 0) {
    return <ConnectPanel type="youtube" />;
  }

  return (
    <div className="max-w-6xl space-y-6">
      <YouTubeHelpModal open={showHelp} onClose={() => setShowHelp(false)} />

      <div>
        <h1 className="sd-display text-2xl font-bold flex items-center gap-1.5 text-[var(--sd-ink)]">
          YouTube
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="p-0.5 rounded-full text-amber-600 hover:bg-amber-50"
            aria-label="YouTube setup guide"
          >
            <CircleAlert className="w-4 h-4" />
          </button>
        </h1>
        <p className="text-sm text-[var(--sd-muted)] mt-0.5">
          Pick a channel to manage, or connect another one.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map((c) => (
          <Link key={c.id} to={`/youtube/${c.id}`} className="sd-card sd-card-link p-4 flex items-center gap-3.5">
            <div className="sd-icon-badge w-11 h-11 bg-red-50 text-red-600 shrink-0">
              <Youtube className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[var(--sd-ink)] truncate">{c.name}</p>
              {c.config?.youtubeChannelTitle && (
                <p className="text-xs text-[var(--sd-muted)] truncate">{c.config.youtubeChannelTitle}</p>
              )}
            </div>
          </Link>
        ))}

        <button
          type="button"
          onClick={connectAnother}
          disabled={startYouTube.isPending}
          className="rounded-2xl border border-dashed border-[var(--sd-line)] bg-transparent p-4 flex items-center gap-3.5 text-[var(--sd-muted)] hover:border-purple-300 hover:text-purple-600 hover:bg-white transition-colors disabled:opacity-50"
        >
          <div className="sd-icon-badge w-11 h-11 bg-[var(--sd-surface-alt)] shrink-0">
            <Plus className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium">
            {startYouTube.isPending ? 'Redirecting…' : 'Connect another channel'}
          </span>
        </button>
      </div>
    </div>
  );
}
