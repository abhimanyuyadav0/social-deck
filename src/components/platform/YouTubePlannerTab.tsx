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
} from 'lucide-react';
import {
  type Connection,
  type YouTubePrivacyStatus,
  type YouTubeStudioPost,
  useCreateYouTubePost,
  useDeleteYouTubePost,
  usePublishYouTubePost,
  useUpdateYouTubePost,
  useYouTubePosts,
} from '@/api/services/socialDeck';

const STATUS_BADGE: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700',
  scheduled: 'bg-indigo-100 text-indigo-700',
  publishing: 'bg-blue-100 text-blue-700',
  published: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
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

export default function YouTubePlannerTab({ connection }: { connection: Connection }) {
  const [cursorDate, setCursorDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const activeMonth = monthKey(cursorDate);

  const { data, isLoading } = useYouTubePosts(connection.id, activeMonth);
  const createPost = useCreateYouTubePost(connection.id);
  const updatePost = useUpdateYouTubePost(connection.id);
  const deletePost = useDeleteYouTubePost(connection.id);
  const publishPost = usePublishYouTubePost(connection.id);

  const posts = data?.data?.posts ?? [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [privacyStatus, setPrivacyStatus] = useState<YouTubePrivacyStatus>('private');
  const [publishAtLocal, setPublishAtLocal] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [manualLink, setManualLink] = useState('');

  const selectedPost = editingId ? posts.find((p) => p.id === editingId) ?? null : null;
  const isPublished = selectedPost?.status === 'published';
  const publishedResult = selectedPost?.results?.find(
    (r) => r.connectionId === connection.id && r.status === 'published',
  );
  const publishedVideoUrl = publishedResult?.externalUrl || '';
  const publishedStudioUrl = publishedResult?.externalId
    ? `https://studio.youtube.com/video/${publishedResult.externalId}/edit`
    : '';

  const studioUrl = connection.config?.youtubeChannelId
    ? `https://studio.youtube.com/channel/${connection.config.youtubeChannelId}`
    : 'https://studio.youtube.com';

  const resetForm = (dateStr?: string) => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setTagsText('');
    setVideoUrl('');
    setVideoFile(null);
    setPrivacyStatus('private');
    setPublishAtLocal(dateStr ? `${dateStr}T10:00` : '');
    setUploadProgress(null);
    setManualLink('');
  };

  const loadPostIntoForm = (post: YouTubeStudioPost) => {
    setEditingId(post.id);
    setTitle(post.title);
    setDescription(post.description || post.content || '');
    setTagsText((post.tags || []).join(', '));
    setVideoUrl(post.videoUrl || '');
    setVideoFile(null);
    setPrivacyStatus(post.privacyStatus || 'private');
    setPublishAtLocal(toDatetimeLocalValue(post.publishAt || post.scheduledAt));
    setUploadProgress(null);
    const ytResult = post.results?.find((r) => r.connectionId === connection.id);
    setManualLink(ytResult?.externalUrl || '');
  };

  const postsByDay = useMemo(() => {
    const map = new Map<string, YouTubeStudioPost[]>();
    for (const p of posts) {
      const anchor = p.publishAt || p.scheduledAt || p.publishedAt || p.createdAt;
      const d = new Date(anchor);
      if (Number.isNaN(d.getTime())) continue;
      const key = dayKeyLocal(d);
      map.set(key, [...(map.get(key) ?? []), p]);
    }
    return map;
  }, [posts]);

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

  const isoPublishAt = publishAtLocal ? new Date(publishAtLocal).toISOString() : null;
  const isFutureSchedule =
    !!isoPublishAt && new Date(isoPublishAt).getTime() > Date.now() + 60_000;

  const handleSave = (publishNow: boolean) => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    if (publishNow && !videoFile && !videoUrl.trim()) {
      toast.error('Choose a video file or provide a video URL before uploading');
      return;
    }

    if (editingId) {
      if (publishNow) {
        setUploadProgress(videoFile ? 0 : null);
        publishPost.mutate(
          {
            postId: editingId,
            file: videoFile,
            privacyStatus: isFutureSchedule ? 'private' : privacyStatus,
            publishAt: isFutureSchedule ? isoPublishAt : null,
            onProgress: (pct) => setUploadProgress(pct),
          },
          {
            onSuccess: () => {
              toast.success('Uploaded to YouTube');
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
        setUploadProgress(videoFile ? 0 : null);
        updatePost.mutate(
          {
            postId: editingId,
            title: title.trim(),
            description,
            tags: parsedTags,
            videoUrl: videoUrl.trim() || null,
            file: videoFile,
            privacyStatus: isFutureSchedule ? 'private' : privacyStatus,
            scheduledAt: isoPublishAt,
            publishAt: isFutureSchedule ? isoPublishAt : null,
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

    setUploadProgress(videoFile ? 0 : null);
    createPost.mutate(
      {
        title: title.trim(),
        description,
        tags: parsedTags,
        videoUrl: videoUrl.trim() || undefined,
        file: videoFile,
        privacyStatus: isFutureSchedule ? 'private' : privacyStatus,
        scheduledAt: isoPublishAt,
        publishAt: isFutureSchedule ? isoPublishAt : null,
        publishNow,
        onProgress: (pct) => setUploadProgress(pct),
      },
      {
        onSuccess: (res) => {
          toast.success(res.message || (publishNow ? 'Uploaded to YouTube' : 'Planned post saved'));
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
      toast.error('Paste the YouTube video URL or ID');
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
      {/* Month Calendar */}
      <div className="lg:col-span-2 sd-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-red-500" />
            <h2 className="font-bold text-sm text-[var(--sd-ink)]">
              {cursorDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={studioUrl}
              target="_blank"
              rel="noreferrer"
              className="sd-btn sd-btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1"
            >
              YouTube Studio
              <ExternalLink className="w-3 h-3" />
            </a>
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
          </div>
        </div>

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
                    isToday ? 'border-red-300 bg-red-50/30' : 'border-slate-200/80 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[11px] font-bold ${
                        isToday ? 'text-red-600' : 'text-slate-600'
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
      </div>

      {/* Plan / Upload Form */}
      <div className="sd-card p-5 space-y-4 h-fit">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-[var(--sd-ink)]">
            {isPublished
              ? 'Published Video'
              : editingId
                ? 'Edit Planned Post'
                : 'Plan or Upload Video'}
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
                Already uploaded to YouTube
              </span>
              <span className="sd-badge bg-white text-emerald-800 border-emerald-200 capitalize">
                {selectedPost?.privacyStatus || 'private'}
              </span>
            </div>
            <p className="text-[11px] text-emerald-900/80 leading-relaxed">
              The video is stored on YouTube (not on Social Deck). To update its title, description, or visibility, edit it in YouTube Studio.
            </p>
            {(publishedVideoUrl || publishedStudioUrl) && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {publishedVideoUrl && (
                  <a
                    href={publishedVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="sd-btn sd-btn-secondary px-2.5 py-1 text-xs inline-flex items-center gap-1 bg-white"
                  >
                    Watch on YouTube <ExternalLink className="w-3 h-3" />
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
              placeholder="Video title"
              className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm ${
                isPublished ? 'bg-slate-50 text-slate-600' : ''
              }`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[var(--sd-muted)]">Description</label>
              <CopyButton value={description} label="Description" />
            </div>
            <textarea
              rows={3}
              value={description}
              readOnly={isPublished}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Video description…"
              className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm ${
                isPublished ? 'bg-slate-50 text-slate-600' : ''
              }`}
            />
          </div>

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
              placeholder="shorts, tutorial, ai"
              className={`w-full px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-sm ${
                isPublished ? 'bg-slate-50 text-slate-600' : ''
              }`}
            />
          </div>

          {!isPublished && (
            <>
              <div className="grid grid-cols-2 gap-2.5">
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
                <div>
                  <label className="block text-xs font-semibold text-[var(--sd-muted)] mb-1">
                    Schedule / Publish At
                  </label>
                  <input
                    type="datetime-local"
                    value={publishAtLocal}
                    onChange={(e) => setPublishAtLocal(e.target.value)}
                    className="w-full px-2 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs"
                  />
                </div>
              </div>

              <p className="text-[11px] text-slate-500 flex items-start gap-1.5 bg-slate-50 p-2 rounded-lg">
                {privacyStatus === 'private' || isFutureSchedule ? (
                  <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                ) : privacyStatus === 'unlisted' ? (
                  <EyeOff className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                ) : (
                  <Globe className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-500" />
                )}
                <span>
                  {isFutureSchedule
                    ? 'Scheduled uploads use YouTube publishAt (YouTube keeps it private until that time).'
                    : 'Defaults to Private. Unaudited Google Cloud projects may be locked to private by YouTube.'}
                </span>
              </p>

              <div>
                <label className="block text-xs font-semibold text-[var(--sd-muted)] mb-1">
                  Video file (for direct upload) or URL
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] ?? null)}
                  className="w-full text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-100 file:text-xs file:font-semibold"
                />
                {videoFile && (
                  <p className="text-[11px] text-slate-500 mt-1 truncate">
                    Selected: {videoFile.name} ({Math.round(videoFile.size / 1024 / 1024)} MB)
                  </p>
                )}
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="Or https://... video URL"
                  className="w-full mt-2 px-3 py-2 rounded-xl border border-[var(--sd-line-soft)] text-xs"
                />
              </div>

              {uploadProgress !== null && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-indigo-600">
                    <span>Uploading video…</span>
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
                  Upload to YouTube
                </button>
              </div>
            </>
          )}

          {editingId && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              {!isPublished && (
                <>
                  <label className="block text-[11px] font-semibold text-[var(--sd-muted)]">
                    Uploaded manually? Paste YouTube link to mark posted:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={manualLink}
                      onChange={(e) => setManualLink(e.target.value)}
                      placeholder="https://youtube.com/watch?v=..."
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
