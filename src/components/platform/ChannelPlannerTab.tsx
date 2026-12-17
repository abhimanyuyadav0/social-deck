import { useMemo, useState } from 'react';
import { toast } from 'glintly-ui';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ExternalLink,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  Lock,
  Globe,
  EyeOff,
  Clock,
  List,
  Search,
} from 'lucide-react';
import type { PlatformType } from '@/components/platform/ConnectPanel';
import {
  type Connection,
  type ChannelStudioPost,
  type YouTubePrivacyStatus,
  useChannelPosts,
  useChannelPostsInfinite,
  useCreateChannelPost,
  useDeleteChannelPost,
  usePublishChannelPost,
  useUpdateChannelPost,
} from '@/api/services/socialDeck';

const STATUS_BADGE: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700',
  scheduled: 'bg-indigo-100 text-indigo-700',
  publishing: 'bg-blue-100 text-blue-700',
  published: 'bg-emerald-100 text-emerald-700',
  partial: 'bg-amber-100 text-amber-800',
  failed: 'bg-red-100 text-red-700',
};

const PLATFORM_NAME: Record<PlatformType, string> = {
  youtube: 'YouTube',
  facebook: 'Facebook Page',
  instagram: 'Instagram',
  community: 'Community',
  linkedin: 'LinkedIn',
};

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function dayKeyLocal(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function toDatetimeLocalValue(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success(`${label} copied`);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      type="button"
      onClick={copy}
      disabled={!value}
      className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-40"
    >
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export default function ChannelPlannerTab({
  connection,
  type,
}: {
  connection: Connection;
  type: PlatformType;
}) {
  const isYouTube = type === 'youtube';
  const isInstagram = type === 'instagram';
  const isCommunity = type === 'community';
  const supportsImages = !isYouTube;
  const supportsVideo = isYouTube || isInstagram || type === 'facebook';

  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [filterClientRef, setFilterClientRef] = useState('');

  const [cursorDate, setCursorDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const activeMonth = monthKey(cursorDate);

  const { data, isLoading } = useChannelPosts(connection.id, activeMonth, filterClientRef);
  const pagedQuery = useChannelPostsInfinite(connection.id, {
    clientRef: filterClientRef,
    limit: 20,
    enabled: viewMode === 'list',
  });
  const createPost = useCreateChannelPost(connection.id);
  const updatePost = useUpdateChannelPost(connection.id);
  const deletePost = useDeleteChannelPost(connection.id);
  const publishPost = usePublishChannelPost(connection.id);

  const calendarPosts = data?.data?.posts ?? [];
  const pagedPosts = useMemo(
    () => pagedQuery.data?.pages.flatMap((p) => p.data.posts) ?? [],
    [pagedQuery.data],
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(connection.config?.defaultCategory || 'Technology');
  const [tagsText, setTagsText] = useState('');
  const [clientRef, setClientRef] = useState('');
  const [imageUrlsText, setImageUrlsText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [privacyStatus, setPrivacyStatus] = useState<YouTubePrivacyStatus>('private');
  const [publishAtLocal, setPublishAtLocal] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [manualLink, setManualLink] = useState('');

  const selectedPost = editingId
    ? [...calendarPosts, ...pagedPosts].find((p) => p.id === editingId) ?? null
    : null;
  const isPublished = selectedPost?.status === 'published';
  const publishedResult = selectedPost?.results?.find(
    (r) => r.connectionId === connection.id && r.status === 'published',
  );
  const publishedExternalUrl = publishedResult?.externalUrl || '';
  const publishedStudioUrl =
    isYouTube && publishedResult?.externalId
      ? `https://studio.youtube.com/video/${publishedResult.externalId}/edit`
      : '';

  const ytChannelStudioUrl = connection.config?.youtubeChannelId
    ? `https://studio.youtube.com/channel/${connection.config.youtubeChannelId}`
    : 'https://studio.youtube.com';

  const resetForm = (dateStr?: string) => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory(connection.config?.defaultCategory || 'Technology');
    setTagsText('');
    setClientRef('');
    setImageUrlsText('');
    setVideoUrl('');
    setMediaFile(null);
    setPrivacyStatus('private');
    setPublishAtLocal(dateStr ? `${dateStr}T10:00` : '');
    setUploadProgress(null);
    setManualLink('');
  };

  const loadPostIntoForm = (post: ChannelStudioPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setDescription(post.description || post.content || '');
    setCategory(post.category || connection.config?.defaultCategory || 'Technology');
    setTagsText((post.tags || []).join(', '));
    setClientRef(post.clientRef || '');
    setImageUrlsText((post.images || []).join('\n'));
    setVideoUrl(post.videoUrl || '');
    setMediaFile(null);
    setPrivacyStatus(post.privacyStatus || 'private');
    setPublishAtLocal(toDatetimeLocalValue(post.publishAt || post.scheduledAt));
    setUploadProgress(null);
    const chResult = post.results?.find((r) => r.connectionId === connection.id);
    setManualLink(chResult?.externalUrl || '');
  };

  const postsByDay = useMemo(() => {
    const map = new Map<string, ChannelStudioPost[]>();
    for (const p of calendarPosts) {
      const anchor = p.publishAt || p.scheduledAt || p.publishedAt || p.createdAt;
      const d = new Date(anchor);
      if (Number.isNaN(d.getTime())) continue;
      const key = dayKeyLocal(d);
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return map;
  }, [calendarPosts]);

  const calendarCells = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date | null; key: string }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ date: null, key: `empty-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      cells.push({ date, key: dayKeyLocal(date) });
    }
    return cells;
  }, [cursorDate]);

  const parsedTags = tagsText
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const parsedImages = imageUrlsText
    .split(/[\n,]/)
    .map((u) => u.trim())
    .filter(Boolean);

  const isoScheduleAt = publishAtLocal ? new Date(publishAtLocal).toISOString() : null;
  const isFutureSchedule =
    !!isoScheduleAt && new Date(isoScheduleAt).getTime() > Date.now() + 60_000;

  const handleSave = (publishNow: boolean) => {
    if (!title.trim() && !description.trim()) {
      toast.error('Title or content is required');
      return;
    }

    if (publishNow && isYouTube && !mediaFile && !videoUrl.trim()) {
      toast.error('Choose a video file or provide a video URL before uploading to YouTube');
      return;
    }

    if (publishNow && isInstagram && !mediaFile && !parsedImages.length && !videoUrl.trim()) {
      toast.error('Instagram requires an image or video before publishing');
      return;
    }

    if (editingId) {
      if (publishNow) {
        setUploadProgress(mediaFile ? 0 : null);
        publishPost.mutate(
          {
            postId: editingId,
            file: mediaFile,
            privacyStatus: isYouTube ? (isFutureSchedule ? 'private' : privacyStatus) : undefined,
            publishAt: isYouTube && isFutureSchedule ? isoScheduleAt : null,
            onProgress: (pct) => setUploadProgress(pct),
          },
          {
            onSuccess: () => {
              toast.success(`Published to ${PLATFORM_NAME[type]}`);
              setUploadProgress(null);
              resetForm();
            },
            onError: (e: Error) => {
              setUploadProgress(null);
              toast.error(e.message);
            },
          },
        );
      } else {
        setUploadProgress(mediaFile ? 0 : null);
        updatePost.mutate(
          {
            postId: editingId,
            title: title.trim() || description.trim().slice(0, 100),
            description,
            images: supportsImages ? parsedImages : undefined,
            category: isCommunity ? category.trim() : undefined,
            tags: parsedTags,
            clientRef: clientRef.trim(),
            videoUrl: supportsVideo ? videoUrl.trim() || null : null,
            file: mediaFile,
            privacyStatus: isYouTube ? (isFutureSchedule ? 'private' : privacyStatus) : undefined,
            scheduledAt: isoScheduleAt,
            publishAt: isYouTube && isFutureSchedule ? isoScheduleAt : null,
            onProgress: (pct) => setUploadProgress(pct),
          },
          {
            onSuccess: () => {
              toast.success('Planned post updated');
              setUploadProgress(null);
              resetForm();
            },
            onError: (e: Error) => {
              setUploadProgress(null);
              toast.error(e.message);
            },
          },
        );
      }
      return;
    }

    setUploadProgress(mediaFile ? 0 : null);
    createPost.mutate(
      {
        title: title.trim() || description.trim().slice(0, 100),
        description,
        images: supportsImages ? parsedImages : undefined,
        category: isCommunity ? category.trim() : undefined,
        tags: parsedTags,
        clientRef: clientRef.trim() || undefined,
        videoUrl: supportsVideo ? videoUrl.trim() || undefined : undefined,
        file: mediaFile,
        privacyStatus: isYouTube ? (isFutureSchedule ? 'private' : privacyStatus) : undefined,
        scheduledAt: isoScheduleAt,
        publishAt: isYouTube && isFutureSchedule ? isoScheduleAt : null,
        publishNow,
        onProgress: (pct) => setUploadProgress(pct),
      },
      {
        onSuccess: (res) => {
          toast.success(
            res.message ||
              (publishNow ? `Published to ${PLATFORM_NAME[type]}` : 'Planned post saved'),
          );
          setUploadProgress(null);
          resetForm();
        },
        onError: (e: Error) => {
          setUploadProgress(null);
          toast.error(e.message);
        },
      },
    );
  };

  const handleMarkPosted = () => {
    if (!editingId) return;
    if (!manualLink.trim()) {
      toast.error(`Paste the ${PLATFORM_NAME[type]} post URL or ID`);
      return;
    }
    updatePost.mutate(
      {
        postId: editingId,
        markAsPosted: true,
        externalUrl: manualLink.trim(),
      },
      {
        onSuccess: () => {
          toast.success('Marked as posted');
          resetForm();
        },
        onError: (e: Error) => toast.error(e.message),
      },
    );
  };

  const busy = createPost.isPending || updatePost.isPending || publishPost.isPending;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Month Calendar / Newest List */}
      <div className="lg:col-span-2 sd-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'calendar' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                Calendar
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1 rounded-md font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'list' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-600'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                Newest
              </button>
            </div>
            {viewMode === 'calendar' && (
              <h2 className="font-bold text-sm text-[var(--sd-ink)]">
                {cursorDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </h2>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative">
              <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterClientRef}
                onChange={(e) => setFilterClientRef(e.target.value)}
                placeholder="Filter clientRef…"
                className="pl-7 pr-2.5 py-1 rounded-lg border border-[var(--sd-line-soft)] text-xs w-36"
              />
            </div>
            {isYouTube && (
              <a
                href={ytChannelStudioUrl}
                target="_blank"
                rel="noreferrer"
                className="sd-btn sd-btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
              >
                YouTube Studio
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {viewMode === 'calendar' && (
              <>
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() - 1, 1))}
                  className="sd-btn sd-btn-secondary p-1.5"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    setCursorDate(new Date(now.getFullYear(), now.getMonth(), 1));
                  }}
                  className="sd-btn sd-btn-secondary px-2.5 py-1.5 text-xs"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date(cursorDate.getFullYear(), cursorDate.getMonth() + 1, 1))}
                  className="sd-btn sd-btn-secondary p-1.5"
                  aria-label="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {viewMode === 'list' ? (
          pagedQuery.isLoading ? (
            <div className="sd-skeleton h-72 w-full" />
          ) : pagedPosts.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--sd-muted)]">
              No posts found{filterClientRef.trim() ? ` matching clientRef "${filterClientRef.trim()}"` : ''}.
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="divide-y divide-slate-100 border border-slate-200/80 rounded-xl">
                {pagedPosts.map((p) => {
                  const anchor = p.publishAt || p.scheduledAt || p.publishedAt || p.createdAt;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => loadPostIntoForm(p)}
                      className={`w-full text-left p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors ${
                        editingId === p.id ? 'bg-indigo-50/50' : ''
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[var(--sd-ink)] truncate">
                          {p.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500">
                          {anchor && <span>{new Date(anchor).toLocaleString()}</span>}
                          {p.clientRef && (
                            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                              ref: {p.clientRef}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`sd-badge shrink-0 capitalize ${
                          STATUS_BADGE[p.status] ?? STATUS_BADGE.draft
                        }`}
                      >
                        {p.status}
                      </span>
                    </button>
                  );
                })}
              </div>
              {pagedQuery.hasNextPage && (
                <button
                  type="button"
                  disabled={pagedQuery.isFetchingNextPage}
                  onClick={() => pagedQuery.fetchNextPage()}
                  className="sd-btn sd-btn-secondary w-full py-2 text-xs"
                >
                  {pagedQuery.isFetchingNextPage ? 'Loading more…' : 'Load more'}
                </button>
              )}
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1.5 text-[11px] font-semibold text-slate-400 text-center">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            {isLoading ? (
              <div className="sd-skeleton h-72 w-full" />
            ) : (
              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell) => {
                  if (!cell.date) {
                    return <div key={cell.key} className="min-h-24 rounded-xl bg-slate-50/60" />;
                  }
                  const dayPosts = postsByDay.get(cell.key) ?? [];
                  const isToday = cell.key === dayKeyLocal(new Date());
                  return (
                    <div
                      key={cell.key}
                      onClick={() => resetForm(cell.key)}
                      className={`min-h-24 rounded-xl border p-1.5 cursor-pointer transition-colors hover:border-indigo-300 ${
                        isToday ? 'border-indigo-300 bg-indigo-50/30' : 'border-slate-200/80 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-[11px] font-bold ${
                            isToday ? 'text-indigo-600' : 'text-slate-600'
                          }`}
                        >
                          {cell.date.getDate()}
                        </span>
                        <Plus className="w-3 h-3 text-slate-300" />
                      </div>
                      <div className="space-y-1">
                        {dayPosts.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              loadPostIntoForm(p);
                            }}
                            className={`w-full text-left px-1.5 py-1 rounded-md text-[10px] font-semibold truncate block ${
                              STATUS_BADGE[p.status] ?? STATUS_BADGE.draft
                            } ${editingId === p.id ? 'ring-2 ring-indigo-500' : ''}`}
                            title={p.title}
                          >
                            {p.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Plan / Schedule / Publish Form */}
      <div className="sd-card p-5 space-y-4 h-fit">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-[var(--sd-ink)]">
            {isPublished
              ? `Published ${isYouTube ? 'Video' : 'Post'}`
              : editingId
                ? 'Edit Scheduled Post'
                : 'Plan or Schedule Post'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => resetForm()}
              className="text-xs text-slate-500 hover:text-slate-800"
            >
              New post
            </button>
          )}
        </div>

        {isPublished && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Already published on {PLATFORM_NAME[type]}
              </span>
              {isYouTube && (
                <span className="sd-badge bg-white text-emerald-800 border-emerald-200 capitalize">
                  {selectedPost?.privacyStatus || 'private'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-emerald-900/80 leading-relaxed">
              This post is already live on {PLATFORM_NAME[type]}.
              {isYouTube
                ? ' Edit its title, description, or visibility directly in YouTube Studio.'
                : ''}
            </p>
            {(publishedExternalUrl || publishedStudioUrl) && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {publishedExternalUrl && (
                  <a
                    href={publishedExternalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-btn sd-btn-secondary px-2.5 py-1 text-xs inline-flex items-center gap-1 bg-white"
                  >
                    View Post <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {publishedStudioUrl && (
                  <a
                    href={publishedStudioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-btn sd-btn-primary px-2.5 py-1 text-xs inline-flex items-center gap-1"
                  >
                    Edit in YouTube Studio <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[var(--sd-muted)]">Title</label>
              <CopyButton value={title} label="Title" />
            </div>
            <input
              type="text"
              value={title}
              readOnly={isPublished}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isYouTube ? 'Video title' : 'Post title / headline'}
              className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm ${
                isPublished ? 'bg-slate-50 text-slate-600' : ''
              }`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[var(--sd-muted)]">
                {isYouTube ? 'Description' : 'Caption / Body'}
              </label>
              <CopyButton value={description} label={isYouTube ? 'Description' : 'Content'} />
            </div>
            <textarea
              rows={3}
              value={description}
              readOnly={isPublished}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isYouTube ? 'Video description…' : 'Write your post…'}
              className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm ${
                isPublished ? 'bg-slate-50 text-slate-600' : ''
              }`}
            />
          </div>

          {isCommunity && !isPublished && (
            <div>
              <label className="block text-xs font-semibold text-[var(--sd-muted)] mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Technology"
                className="w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[var(--sd-muted)]">
                Tags (comma-separated)
              </label>
              <CopyButton value={tagsText} label="Tags" />
            </div>
            <input
              type="text"
              value={tagsText}
              readOnly={isPublished}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="launch, updates, ai"
              className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm ${
                isPublished ? 'bg-slate-50 text-slate-600' : ''
              }`}
            />
          </div>

          {(!isPublished || clientRef) && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[var(--sd-muted)]">
                  External Ref (clientRef)
                </label>
                {clientRef && <CopyButton value={clientRef} label="clientRef" />}
              </div>
              <input
                type="text"
                value={clientRef}
                readOnly={isPublished}
                maxLength={160}
                onChange={(e) => setClientRef(e.target.value)}
                placeholder="Optional caller ID (e.g. ep-12)"
                className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs font-mono ${
                  isPublished ? 'bg-slate-50 text-slate-600' : ''
                }`}
              />
            </div>
          )}

          {!isPublished && (
            <>
              <div className={isYouTube ? 'grid grid-cols-2 gap-2.5' : ''}>
                {isYouTube && (
                  <div>
                    <label className="block text-xs font-semibold text-[var(--sd-muted)] mb-1">
                      Privacy
                    </label>
                    <select
                      value={isFutureSchedule ? 'private' : privacyStatus}
                      disabled={isFutureSchedule}
                      onChange={(e) => setPrivacyStatus(e.target.value as YouTubePrivacyStatus)}
                      className="w-full px-2.5 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs bg-white"
                    >
                      <option value="private">Private</option>
                      <option value="unlisted">Unlisted</option>
                      <option value="public">Public</option>
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[var(--sd-muted)] mb-1">
                    {isYouTube ? 'Schedule / Publish At' : 'Schedule Date & Time'}
                  </label>
                  <input
                    type="datetime-local"
                    value={publishAtLocal}
                    onChange={(e) => setPublishAtLocal(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 flex items-start gap-1.5 bg-slate-50 p-2 rounded-lg">
                {isYouTube ? (
                  <>
                    {privacyStatus === 'private' || isFutureSchedule ? (
                      <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                    ) : privacyStatus === 'unlisted' ? (
                      <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                    )}
                    <span>
                      {isFutureSchedule
                        ? 'Upload now uses YouTube publishAt; Save Planned hosts the video and auto-uploads via cron.'
                        : 'Defaults to Private. Unaudited Google Cloud projects may be locked to private by YouTube.'}
                    </span>
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-indigo-500" />
                    <span>
                      {publishAtLocal
                        ? 'Save Planned stores this post and publishes automatically within 5 minutes after the scheduled time.'
                        : 'Pick a date/time to schedule automatically, or click Publish Now.'}
                    </span>
                  </>
                )}
              </p>

              <div>
                <label className="block text-xs font-semibold text-[var(--sd-muted)] mb-1">
                  {isYouTube ? 'Video file (or URL)' : 'Upload image / video (or paste URL below)'}
                </label>
                <input
                  type="file"
                  accept={isYouTube ? 'video/*' : supportsVideo ? 'image/*,video/*' : 'image/*'}
                  onChange={(e) => setMediaFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-xs file:font-semibold"
                />
                {mediaFile && (
                  <p className="text-[11px] text-slate-500 mt-1 truncate">
                    Selected: {mediaFile.name} ({Math.max(1, Math.round(mediaFile.size / 1024 / 1024))} MB)
                  </p>
                )}

                {supportsImages && (
                  <textarea
                    rows={2}
                    value={imageUrlsText}
                    onChange={(e) => setImageUrlsText(e.target.value)}
                    placeholder="Image URLs (one per line or comma-separated)"
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs"
                  />
                )}

                {supportsVideo && (
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Or https://... video URL"
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs"
                  />
                )}
              </div>

              {uploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-indigo-600">
                    <span>Uploading media…</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSave(false)}
                  className="sd-btn sd-btn-secondary flex-1 py-2 text-xs"
                >
                  {editingId ? 'Save Changes' : 'Save Planned'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleSave(true)}
                  className="sd-btn sd-btn-primary flex-1 py-2 text-xs inline-flex items-center justify-center gap-1.5"
                >
                  {publishPost.isPending || createPost.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {isYouTube ? 'Upload to YouTube' : 'Publish Now'}
                </button>
              </div>
            </>
          )}

          {editingId && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {!isPublished && (
                <>
                  <label className="block text-[11px] font-semibold text-[var(--sd-muted)]">
                    Posted manually? Paste {PLATFORM_NAME[type]} link to mark posted:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualLink}
                      onChange={(e) => setManualLink(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sd-line-soft)] text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleMarkPosted}
                      className="sd-btn sd-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Posted
                    </button>
                  </div>
                </>
              )}
              <button
                type="button"
                disabled={deletePost.isPending}
                onClick={() =>
                  deletePost.mutate(editingId, {
                    onSuccess: () => {
                      toast.success('Removed from planner');
                      resetForm();
                    },
                    onError: (e: Error) => toast.error(e.message),
                  })
                }
                className="text-xs text-red-600 hover:underline inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Delete from planner
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
