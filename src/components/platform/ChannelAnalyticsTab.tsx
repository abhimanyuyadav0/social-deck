import { useState } from 'react';
import {
  Eye,
  ThumbsUp,
  MessageSquare,
  Film,
  RefreshCw,
  ExternalLink,
  Users,
  Share2,
  Bookmark,
  TriangleAlert,
} from 'lucide-react';
import type { PlatformType } from '@/components/platform/ConnectPanel';
import { type Connection, useChannelAnalytics } from '@/api/services/socialDeck';

const DAYS_OPTIONS = [7, 30, 60, 90] as const;

function fmtNum(v: number | null | undefined) {
  return typeof v === 'number' && Number.isFinite(v) ? v.toLocaleString() : '—';
}

export default function ChannelAnalyticsTab({
  connection,
  type,
}: {
  connection: Connection;
  type: PlatformType;
}) {
  const isYouTube = type === 'youtube';
  const [days, setDays] = useState<number>(30);

  const { data, isLoading, isFetching, error, refetch } = useChannelAnalytics(
    connection.id,
    type,
    days,
  );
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
        <p className="font-semibold">Could not load analytics</p>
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
  const items = analytics?.videos ?? [];
  const warning = analytics?.warning;

  const stats = [
    { label: 'Total Views', value: summary.totalViews.toLocaleString(), icon: Eye, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Total Likes', value: summary.totalLikes.toLocaleString(), icon: ThumbsUp, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Comments', value: summary.totalComments.toLocaleString(), icon: MessageSquare, color: 'text-amber-600 bg-amber-50' },
    {
      label: isYouTube ? 'Tracked Videos' : 'Tracked Posts',
      value: summary.videoCount.toLocaleString(),
      icon: Film,
      color: 'text-red-600 bg-red-50',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-sm text-[var(--sd-ink)]">
            {isYouTube ? 'Channel Video Performance' : 'Post Performance & Insights'}
          </h2>
          <p className="text-xs text-[var(--sd-muted)]">
            {isYouTube
              ? 'Live views, likes, and comments for videos published through this channel.'
              : `Live views, reach, reactions, comments, and shares from the last ${days} days.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isYouTube && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
              {DAYS_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                    days === d ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          )}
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
      </div>

      {warning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-900">
          <TriangleAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{warning}</span>
        </div>
      )}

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

      {items.length === 0 ? (
        <div className="sd-card p-8 text-center text-sm text-[var(--sd-muted)]">
          No published {isYouTube ? 'YouTube videos' : 'posts'} tracked for this channel{' '}
          {isYouTube ? 'yet' : `in the last ${days} days`}.
        </div>
      ) : (
        <div className="sd-card divide-y divide-slate-100">
          {items.map((v, idx) => {
            const key = v.videoId || v.id || `${idx}`;
            return (
              <div key={key} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                    <p className="font-semibold text-sm text-[var(--sd-ink)] truncate">
                      {v.title || 'Untitled post'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                      {v.mediaType && (
                        <span className="sd-badge bg-indigo-50 text-indigo-700 border-indigo-200">
                          {v.mediaType}
                        </span>
                      )}
                      {isYouTube && (
                        <span className="sd-badge bg-slate-100 text-slate-700 capitalize">
                          {v.privacyStatus}
                        </span>
                      )}
                      {v.publishAt && (
                        <span>Scheduled {new Date(v.publishAt).toLocaleString()}</span>
                      )}
                      {v.publishedAt && !v.publishAt && (
                        <span>Published {new Date(v.publishedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                    {v.error && <p className="text-[11px] text-amber-700 mt-1">{v.error}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 shrink-0 text-xs font-semibold text-slate-700">
                  <span className="inline-flex items-center gap-1" title="Views">
                    <Eye className="w-3.5 h-3.5 text-slate-400" />
                    {fmtNum(v.viewCount)}
                  </span>
                  {!isYouTube && (
                    <span className="inline-flex items-center gap-1" title="Reach">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {fmtNum(v.reachCount)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1" title="Likes">
                    <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                    {fmtNum(v.likeCount)}
                  </span>
                  <span className="inline-flex items-center gap-1" title="Comments">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                    {fmtNum(v.commentCount)}
                  </span>
                  {!isYouTube && v.shareCount !== undefined && v.shareCount !== null && (
                    <span className="inline-flex items-center gap-1" title="Shares">
                      <Share2 className="w-3.5 h-3.5 text-slate-400" />
                      {fmtNum(v.shareCount)}
                    </span>
                  )}
                  {type === 'instagram' && v.saveCount !== undefined && v.saveCount !== null && (
                    <span className="inline-flex items-center gap-1" title="Saves">
                      <Bookmark className="w-3.5 h-3.5 text-slate-400" />
                      {fmtNum(v.saveCount)}
                    </span>
                  )}
                  {(v.url || v.studioUrl) && (
                    <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                      {v.url && (
                        <a
                          href={v.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                        >
                          {isYouTube ? 'Watch' : 'View'} <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {v.studioUrl && (
                        <a
                          href={v.studioUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-600 hover:underline inline-flex items-center gap-0.5"
                        >
                          Studio <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
