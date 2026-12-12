import { Eye, ThumbsUp, MessageSquare, Film, RefreshCw, ExternalLink } from 'lucide-react';
import { type Connection, useYouTubeAnalytics } from '@/api/services/socialDeck';

export default function YouTubeAnalyticsTab({ connection }: { connection: Connection }) {
  const { data, isLoading, isFetching, error, refetch } = useYouTubeAnalytics(connection.id);
  const analytics = data?.data;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid sm:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="sd-skeleton h-24" />
          ))}
        </div>
        <div className="sd-skeleton h-48" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="sd-card p-6 text-sm text-red-600 space-y-2">
        <p className="font-semibold">Could not load YouTube analytics</p>
        <p className="text-xs text-slate-600">{(error as Error).message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="sd-btn sd-btn-secondary px-3 py-1.5 text-xs"
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = analytics?.summary ?? {
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
    videoCount: 0,
  };
  const videos = analytics?.videos ?? [];

  const stats = [
    { label: 'Total Views', value: summary.totalViews.toLocaleString(), icon: Eye, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Total Likes', value: summary.totalLikes.toLocaleString(), icon: ThumbsUp, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Comments', value: summary.totalComments.toLocaleString(), icon: MessageSquare, color: 'text-amber-600 bg-amber-50' },
    { label: 'Tracked Videos', value: summary.videoCount.toLocaleString(), icon: Film, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-sm text-[var(--sd-ink)]">Channel Video Performance</h2>
          <p className="text-xs text-[var(--sd-muted)]">
            Live views, likes, and comments for videos published through this channel.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="sd-btn sd-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="sd-card p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500">{s.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{s.value}</p>
              </div>
              <div className={`sd-icon-badge w-10 h-10 ${s.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {videos.length === 0 ? (
        <div className="sd-card p-8 text-center text-sm text-[var(--sd-muted)]">
          No published YouTube videos tracked for this channel yet. Upload or mark a video as posted in Calendar &amp; Planner.
        </div>
      ) : (
        <div className="sd-card divide-y divide-slate-100">
          {videos.map((v) => (
            <div key={v.videoId} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {v.thumbnailUrl ? (
                  <img
                    src={v.thumbnailUrl}
                    alt={v.title}
                    className="w-20 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-12 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                    <Film className="w-4 h-4 text-slate-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[var(--sd-ink)] truncate">{v.title}</p>
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                    <span className="sd-badge bg-slate-100 text-slate-700 capitalize">
                      {v.privacyStatus}
                    </span>
                    {v.publishAt && (
                      <span>Scheduled {new Date(v.publishAt).toLocaleString()}</span>
                    )}
                    {v.publishedAt && !v.publishAt && (
                      <span>Published {new Date(v.publishedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-5 shrink-0 text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-slate-400" />
                  {v.viewCount.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                  {v.likeCount.toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  {v.commentCount.toLocaleString()}
                </span>
                <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                  <a
                    href={v.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                  >
                    Watch <ExternalLink className="w-3 h-3" />
                  </a>
                  <a
                    href={v.studioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-600 hover:underline inline-flex items-center gap-0.5"
                  >
                    Studio <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
