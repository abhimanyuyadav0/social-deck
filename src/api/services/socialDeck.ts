import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, apiUploadWithProgress } from '@/api/client';

export type Platform = {
  id: string;
  name: string;
  description: string;
  status: 'available' | 'coming_soon';
  icon: string;
};

export type Connection = {
  id: string;
  type: string;
  name: string;
  status: string;
  /** Each connection has exactly one dedicated AI context — null until a briefing is saved. */
  contextId: string | null;
  config: {
    defaultCategory?: string;
    defaultTags?: string[];
    ttfEmail?: string;
    ttfAuthorName?: string;
    communityKeyPrefix?: string;
    linkedinProfileName?: string;
    linkedinEmail?: string;
    linkedinPersonUrn?: string;
    youtubeChannelId?: string;
    youtubeChannelTitle?: string;
    instagramUserId?: string;
    instagramUsername?: string;
    facebookPageId?: string;
    facebookPageName?: string;
    linkedAt?: string;
  };
  lastUsedAt?: string;
  lastError?: string;
};

export type SocialPost = {
  id: string;
  title: string;
  content: string;
  images: string[];
  videoUrl?: string | null;
  category: string;
  tags: string[];
  status: string;
  publishedAt?: string;
  targetConnectionIds?: string[];
  results: Array<{
    connectionId?: string;
    connectionType?: string;
    connectionName: string;
    status: string;
    externalUrl?: string;
    error?: string;
  }>;
  source?: string;
  clientRef?: string;
  createdAt: string;
};

const keys = {
  platforms: ['social-deck', 'platforms'] as const,
  connections: ['social-deck', 'connections'] as const,
  posts: ['social-deck', 'posts'] as const,
  ai: ['social-deck', 'ai'] as const,
  aiUsage: ['social-deck', 'ai-usage'] as const,
  aiContexts: ['social-deck', 'ai-contexts'] as const,
  autoRun: ['social-deck', 'auto-run'] as const,
  videoSeries: ['social-deck', 'video-series'] as const,
  googleBusinessConfig: ['social-deck', 'google-business-config'] as const,
  googleBusinessReviews: ['social-deck', 'google-business-reviews'] as const,
  googleBusinessLocations: ['social-deck', 'google-business-locations'] as const,
};

export type AiProvider = 'openai' | 'gemini' | 'claude';

export type AiConfig = {
  connected: boolean;
  provider: AiProvider;
  model?: string;
  keyPrefix?: string;
  /** The one provider Compose/Auto Run actually call when several are linked. */
  isDefault?: boolean;
  /** False when temporarily disabled by the user on the AI Models page. */
  enabled?: boolean;
  connectedAt?: string;
  lastUsedAt?: string;
};

/** 'default' defers to whichever provider is marked default on the AI Models page. */
export type AiProviderChoice = 'default' | AiProvider;

export type AiContext = {
  id: string;
  name: string;
  aboutYou: string;
  goals: string;
  references: string;
  voice: string;
  audience: string;
  imageStyle?: string;
  /** Per-connection AI overrides — see this platform's Settings tab. */
  textProvider?: AiProviderChoice;
  /** Blank = that provider's own default model. */
  textModel?: string;
  /** No videoProvider — Veo is Gemini-only, so there's nothing to choose there. */
  imageProvider?: Exclude<AiProviderChoice, 'claude'>;
  hasContext?: boolean;
  connectionCount?: number;
  updatedAt?: string;
};

export type AutoRunConfig = {
  contextId: string;
  contextName: string;
  connectionCount: number;
  enabled: boolean;
  intervalHours: number;
  topics: string[];
  promptHint: string;
  mediaType?: 'none' | 'image' | 'video';
  durationSeconds?: number;
  imageModel?: string;
  videoModel?: string;
  requireApproval?: boolean;
  nextRunAt?: string | null;
  lastRunAt?: string | null;
  lastError?: string;
  lastStatus?: 'idle' | 'running' | 'success' | 'failed' | 'skipped' | 'video_pending' | 'awaiting_review';
  runCount?: number;
  lastPostId?: string | null;
};

export function usePlatforms() {
  return useQuery({
    queryKey: keys.platforms,
    queryFn: () =>
      api<{ success: boolean; data: { platforms: Platform[] } }>('/social-deck/platforms'),
  });
}

export function useConnections() {
  return useQuery({
    queryKey: keys.connections,
    queryFn: () =>
      api<{ success: boolean; data: { connections: Connection[] } }>('/social-deck/connections'),
  });
}

export function usePosts() {
  return useQuery({
    queryKey: keys.posts,
    queryFn: () =>
      api<{ success: boolean; data: { posts: SocialPost[] } }>('/social-deck/posts'),
  });
}

export function useConnectCommunity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { developerKey: string; name?: string }) =>
      api('/social-deck/connections/community', { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.connections }),
  });
}

export function useStartLinkedInConnect() {
  return useMutation({
    mutationFn: () =>
      api<{ success: boolean; data: { url: string } }>('/social-deck/connections/linkedin/start'),
  });
}

export function useStartYouTubeConnect() {
  return useMutation({
    mutationFn: () =>
      api<{ success: boolean; data: { url: string } }>('/social-deck/connections/youtube/start'),
  });
}

export function useStartInstagramConnect() {
  return useMutation({
    mutationFn: () =>
      api<{ success: boolean; data: { url: string } }>('/social-deck/connections/instagram/start'),
  });
}

export function useStartFacebookConnect() {
  return useMutation({
    mutationFn: () =>
      api<{ success: boolean; data: { url: string } }>('/social-deck/connections/facebook/start'),
  });
}

export function useDisconnectConnection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api(`/social-deck/connections/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.connections });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
    },
  });
}

export function useDisconnectGoogleBusiness() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api('/social-deck/connections/google-business', { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.connections });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
    },
  });
}

/** Every AI provider this user has linked — empty array if none. */
export function useAiConfigs() {
  return useQuery({
    queryKey: keys.ai,
    queryFn: () => api<{ success: boolean; data: { configs: AiConfig[] } }>('/social-deck/ai'),
  });
}

export type AiUsage = {
  callsLastHour: number;
  callsLast24h: number;
  lastCallAt: string | null;
  lastError: {
    at: string;
    statusCode: number;
    rateLimited: boolean;
    message: string;
    provider: AiProvider;
    retryAfterSeconds: number;
    retryAt: string | null;
  } | null;
};

/**
 * Google/OpenAI don't expose a quota-remaining API to callers like us, so this is *our own*
 * call volume/error tracking — the closest thing to "usage" we can actually show.
 */
export function useAiUsage(enabled: boolean) {
  return useQuery({
    queryKey: keys.aiUsage,
    queryFn: () => api<{ success: boolean; data: { usage: AiUsage } }>('/social-deck/ai/usage'),
    enabled,
    refetchInterval: 30_000,
  });
}

export function useAiContexts() {
  return useQuery({
    queryKey: keys.aiContexts,
    queryFn: () =>
      api<{ success: boolean; data: { contexts: AiContext[] } }>('/social-deck/ai/contexts'),
  });
}

export function useCreateAiContext() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<AiContext> & { name: string }) =>
      api<{ success: boolean; data: { context: AiContext } }>('/social-deck/ai/contexts', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.aiContexts });
      qc.invalidateQueries({ queryKey: keys.autoRun });
    },
  });
}

export function useUpdateAiContext() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Partial<AiContext> & { id: string }) =>
      api<{ success: boolean; data: { context: AiContext } }>(`/social-deck/ai/contexts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.aiContexts });
      qc.invalidateQueries({ queryKey: keys.autoRun });
    },
  });
}

export function useDeleteAiContext() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ success: boolean; data: { unassignedConnections: number } }>(
        `/social-deck/ai/contexts/${id}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.aiContexts });
      qc.invalidateQueries({ queryKey: keys.connections });
      qc.invalidateQueries({ queryKey: keys.autoRun });
    },
  });
}

export function useSetConnectionContext() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, contextId }: { id: string; contextId: string | null }) =>
      api<{ success: boolean; data: { connection: Connection } }>(
        `/social-deck/connections/${id}/context`,
        { method: 'PUT', body: JSON.stringify({ contextId }) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.connections });
      qc.invalidateQueries({ queryKey: keys.aiContexts });
      qc.invalidateQueries({ queryKey: keys.autoRun });
    },
  });
}

export function useConnectAi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { apiKey: string; provider: AiProvider; model?: string; makeDefault?: boolean }) =>
      api<{ success: boolean; data: { ai: AiConfig } }>('/social-deck/ai/connect', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.ai });
      qc.invalidateQueries({ queryKey: keys.aiUsage });
    },
  });
}

export function useDisconnectAi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (provider: AiProvider) => api(`/social-deck/ai/${provider}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.ai });
      qc.invalidateQueries({ queryKey: keys.aiUsage });
    },
  });
}

/** Switch which linked provider Compose/Auto Run actually call. */
export function useSetDefaultAi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (provider: AiProvider) =>
      api<{ success: boolean; data: { ai: AiConfig } }>(`/social-deck/ai/${provider}/default`, {
        method: 'PUT',
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.ai }),
  });
}

/** Temporarily disable or re-enable a connected AI provider without removing its API key. */
export function useToggleAiEnabled() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ provider, enabled }: { provider: AiProvider; enabled: boolean }) =>
      api<{ success: boolean; message: string; data: { ai: AiConfig } }>(
        `/social-deck/ai/${provider}/enabled`,
        {
          method: 'PATCH',
          body: JSON.stringify({ enabled }),
        },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.ai }),
  });
}

export function usePublishPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, connectionIds }: { id: string; connectionIds?: string[] }) =>
      api<{ success: boolean; message: string; data: { post: SocialPost } }>(
        `/social-deck/posts/${id}/publish`,
        {
          method: 'POST',
          body: JSON.stringify({ connectionIds }),
        },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.posts }),
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      title: string;
      content: string;
      images?: string[];
      videoUrl?: string | null;
      category?: string;
      tags?: string[];
      connectionIds?: string[];
      publish?: boolean;
    }) =>
      api<{ success: boolean; message: string; data: { post: SocialPost } }>('/social-deck/posts', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.posts }),
  });
}

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      title?: string;
      content?: string;
      image?: string;
      images?: string[];
      videoUrl?: string | null;
      category?: string;
      tags?: string[];
    }) =>
      api<{ success: boolean; message: string; data: { post: SocialPost } }>(
        `/social-deck/posts/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(body),
        },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.posts }),
  });
}

export function useUploadMedia() {
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return api<{
        success: boolean;
        message?: string;
        data: { url: string; type: 'image' | 'video'; filename: string };
      }>('/social-deck/media/upload', {
        method: 'POST',
        body: form,
      });
    },
  });
}

export function useAutoRun() {
  return useQuery({
    queryKey: keys.autoRun,
    queryFn: () =>
      api<{
        success: boolean;
        data: {
          autoRuns: AutoRunConfig[];
          intervalOptions: number[];
          imageModelOptions: string[];
          videoModelOptions: string[];
          videoDurationOptions: number[];
        };
      }>('/social-deck/auto-run'),
    // The cron that runs these ticks every 15 min server-side, independent of this page being
    // open — poll while the page is open so status/next-run stay current without a manual reload.
    refetchInterval: 60_000,
  });
}

export function useUpdateAutoRun() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contextId,
      ...body
    }: Partial<AutoRunConfig> & { topicsText?: string; contextId: string }) =>
      api<{ success: boolean; data: { auto: AutoRunConfig } }>(
        `/social-deck/auto-run/${contextId}`,
        { method: 'PUT', body: JSON.stringify(body) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.autoRun });
      qc.invalidateQueries({ queryKey: keys.posts });
    },
  });
}

export function useRunAutoNow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contextId: string) =>
      api<{
        success: boolean;
        data: { success?: boolean; skipped?: boolean; reason?: string; status?: string };
      }>(
        `/social-deck/auto-run/${contextId}/run-now`,
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.autoRun });
      qc.invalidateQueries({ queryKey: keys.posts });
    },
  });
}

export type VideoSeriesPart = {
  order: number;
  videoUrl: string;
  status: 'pending' | 'posted' | 'failed' | 'skipped';
  durationSeconds: number;
  externalId: string;
  externalUrl?: string;
  postedAt?: string;
  error: string;
};

export type VideoSeries = {
  id: string;
  connectionId: string;
  caption: string;
  sourceVideoUrl: string;
  parts: VideoSeriesPart[];
  intervalMinutes: number;
  segmentSeconds: number;
  status:
    | 'scheduled'
    | 'running'
    | 'paused'
    | 'completed'
    | 'cleaning_up'
    | 'cleaned_up'
    | 'failed';
  currentPartIndex: number;
  nextPostAt?: string | null;
  lastError: string;
  createdAt: string;
  /** True once removed from the active list — hidden from Video Reel Series, kept for Post History. */
  removed: boolean;
};

export function useVideoSeriesList() {
  return useQuery({
    queryKey: keys.videoSeries,
    queryFn: () =>
      api<{ success: boolean; data: { series: VideoSeries[] } }>('/social-deck/video-series'),
    refetchInterval: 60_000,
  });
}

export function useCreateVideoSeries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      video: File;
      connectionId: string;
      caption: string;
      intervalMinutes: number;
      segmentSeconds: number;
    }) => {
      const form = new FormData();
      form.append('video', body.video);
      form.append('connectionId', body.connectionId);
      form.append('caption', body.caption);
      form.append('intervalMinutes', String(body.intervalMinutes));
      form.append('segmentSeconds', String(body.segmentSeconds));
      return api<{ success: boolean; data: { series: VideoSeries } }>('/social-deck/video-series', {
        method: 'POST',
        body: form,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

export function usePauseVideoSeries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ success: boolean; data: { series: VideoSeries } }>(
        `/social-deck/video-series/${id}/pause`,
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

export function useResumeVideoSeries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ success: boolean; data: { series: VideoSeries } }>(
        `/social-deck/video-series/${id}/resume`,
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

/** Change the Post gap on an existing series — e.g. after Instagram's own rate limiting hit. */
export function useUpdateVideoSeriesInterval() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, intervalMinutes }: { id: string; intervalMinutes: number }) =>
      api<{ success: boolean; data: { series: VideoSeries } }>(
        `/social-deck/video-series/${id}/interval`,
        { method: 'PUT', body: JSON.stringify({ intervalMinutes }) },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

/**
 * Removes the series from the active Video Reel Series list and deletes every video file this
 * app uploaded for it. The record itself is kept (not deleted) so already-posted parts still
 * show up in Post History. Does NOT delete anything from Instagram — Meta's API has no delete
 * endpoint for the "Instagram API with Instagram Login" connection type this app uses, only for
 * the Facebook-Login variant. Any already-posted Reels stay live on Instagram.
 */
export function useRemoveVideoSeries() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ success: boolean; data: { removed: boolean; hadPostedParts: boolean } }>(
        `/social-deck/video-series/${id}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

/** Cancel one not-yet-posted part before it publishes — e.g. it cut too short to be worth posting. */
export function useSkipVideoSeriesPart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, order }: { id: string; order: number }) =>
      api<{ success: boolean; data: { series: VideoSeries } }>(
        `/social-deck/video-series/${id}/parts/${order}/skip`,
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

/**
 * Retry a failed or skipped part — resets it to pending and immediately attempts to publish it,
 * same "try now, show the result" behavior as publish-now. A skipped part can only be retried if
 * it was skipped after retry support shipped — older skips already deleted the video file.
 */
export function useRetryVideoSeriesPart() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, order }: { id: string; order: number }) =>
      api<{ success: boolean; data: { series: VideoSeries } }>(
        `/social-deck/video-series/${id}/parts/${order}/retry`,
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

/**
 * Manually publish the next pending part right now instead of waiting for the scheduled Post
 * gap. If you never use this, the normal schedule still posts it automatically.
 */
export function usePublishVideoSeriesPartNow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ success: boolean; data: { series: VideoSeries } }>(
        `/social-deck/video-series/${id}/publish-now`,
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.videoSeries }),
  });
}

export type AutoReplyTemplates = {
  fiveStar?: string[];
  fourStar?: string[];
  threeStar?: string[];
  twoStar?: string[];
  oneStar?: string[];
  ratingOnlyFiveStar?: string[];
  ratingOnlyFourStar?: string[];
  ratingOnlyCritical?: string[];
};

export type GoogleBusinessLocation = {
  id: string;
  name: string;
  locationName: string;
  address: string;
  phone?: string;
  website?: string;
  placeId?: string;
  reviewUrl?: string;
  rating: number;
  totalReviews: number;
  status: string;
  lastUsedAt?: string;
  isCurrent?: boolean;
};

export type GoogleBusinessConfig = {
  connected: boolean;
  isConfigured: boolean;
  connectionId?: string;
  name?: string;
  config?: {
    googleAccountId?: string;
    googleAccountName?: string;
    googleLocationId?: string;
    googleLocationName?: string;
    googleLocationAddress?: string;
    googleLocationPhone?: string;
    googleLocationWebsite?: string;
    googlePlaceId?: string;
    googleReviewUrl?: string;
    autoReplyEnabled?: boolean;
    autoReplyMode?: 'templates' | 'ai';
    autoReplyDelayMinutes?: number;
    autoReplyNotificationEmail?: string;
    autoReplyTemplates?: AutoReplyTemplates;
    totalReviewsCount?: number;
    averageRating?: number;
    linkedAt?: string;
  };
  lastUsedAt?: string;
};

export type GoogleReview = {
  _id: string;
  connectionId: string;
  googleReviewId: string;
  reviewerName: string;
  reviewerPhotoUrl?: string;
  starRating: number;
  comment?: string;
  reviewCreatedAt: string;
  replyStatus: 'pending' | 'replied' | 'failed' | 'manual';
  replyText?: string;
  repliedAt?: string;
  replySource?: 'template_auto' | 'ai_auto' | 'manual';
  replyError?: string;
  simulated?: boolean;
};

export function useGoogleBusinessLocations() {
  return useQuery({
    queryKey: keys.googleBusinessLocations,
    queryFn: () =>
      api<{ success: boolean; data: { locations: GoogleBusinessLocation[]; activeId: string } }>(
        '/social-deck/connections/google-business/locations',
      ),
  });
}

export function useAddGoogleBusinessLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      name: string;
      placeId?: string;
      address?: string;
      phone?: string;
      website?: string;
    }) =>
      api<{ success: boolean; message: string; data: { location: any } }>(
        '/social-deck/connections/google-business/locations',
        { method: 'POST', body: JSON.stringify(body) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
      qc.invalidateQueries({ queryKey: keys.connections });
    },
  });
}

export function useSwitchGoogleBusinessLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) =>
      api<{ success: boolean; message: string; data: { connectionId: string; config: any; name: string } }>(
        '/social-deck/connections/google-business/locations/switch',
        { method: 'POST', body: JSON.stringify({ connectionId }) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
    },
  });
}

export function useRefreshGoogleBusinessLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId?: string | void) =>
      api<{ success: boolean; message: string; data: { config: any; name: string } }>(
        '/social-deck/connections/google-business/locations/refresh',
        { method: 'POST', body: JSON.stringify({ connectionId: connectionId || undefined }) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
    },
  });
}

export function useDeleteGoogleBusinessLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) =>
      api<{ success: boolean; message: string; data: { nextActiveId?: string } }>(
        `/social-deck/connections/google-business/locations/${connectionId}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
      qc.invalidateQueries({ queryKey: keys.connections });
    },
  });
}

export function useStartGoogleBusinessConnect() {
  return useMutation({
    mutationFn: () =>
      api<{ success: boolean; data: { url: string } }>(
        '/social-deck/connections/google-business/start',
      ),
  });
}

export function useConnectDemoGoogleBusiness() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      api<{ success: boolean; data: { connection: Connection } }>(
        '/social-deck/connections/google-business/demo',
        { method: 'POST', body: JSON.stringify({}) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.connections });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
    },
  });
}

export function useGoogleBusinessConfig(connectionId?: string) {
  return useQuery({
    queryKey: [...keys.googleBusinessConfig, connectionId],
    queryFn: () =>
      api<{ success: boolean; data: GoogleBusinessConfig }>(
        `/social-deck/connections/google-business/config${connectionId ? `?connectionId=${connectionId}` : ''}`,
      ),
  });
}

export function useUpdateGoogleBusinessConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      connectionId?: string;
      autoReplyEnabled?: boolean;
      autoReplyMode?: 'templates' | 'ai';
      autoReplyDelayMinutes?: number;
      autoReplyNotificationEmail?: string;
      autoReplyTemplates?: AutoReplyTemplates;
      googleLocationName?: string;
      googleLocationAddress?: string;
      googleLocationPhone?: string;
      googleLocationWebsite?: string;
      googlePlaceId?: string;
      googleReviewUrl?: string;
    }) =>
      api<{ success: boolean; data: { config: GoogleBusinessConfig['config']; name?: string } }>(
        '/social-deck/connections/google-business/config',
        { method: 'PUT', body: JSON.stringify(body) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
      qc.invalidateQueries({ queryKey: keys.connections });
    },
  });
}

export function useGoogleReviews(params: { starRating?: string; replyStatus?: string; connectionId?: string } = {}) {
  const qs = new URLSearchParams();
  if (params.starRating) qs.set('starRating', params.starRating);
  if (params.replyStatus) qs.set('replyStatus', params.replyStatus);
  if (params.connectionId) qs.set('connectionId', params.connectionId);
  const qStr = qs.toString();

  return useQuery({
    queryKey: [...keys.googleBusinessReviews, params.starRating, params.replyStatus, params.connectionId],
    queryFn: () =>
      api<{ success: boolean; data: { reviews: GoogleReview[]; total: number } }>(
        `/social-deck/connections/google-business/reviews${qStr ? `?${qStr}` : ''}`,
      ),
  });
}

export function useSyncGoogleReviews() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (connectionId?: string | void) =>
      api<{ success: boolean; message: string; data: { processedCount: number } }>(
        '/social-deck/connections/google-business/reviews/sync',
        { method: 'POST', body: JSON.stringify({ connectionId: connectionId || undefined }) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
    },
  });
}

export function useReplyGoogleReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ reviewId, replyText, connectionId }: { reviewId: string; replyText: string; connectionId?: string }) =>
      api<{ success: boolean; data: { review: GoogleReview } }>(
        `/social-deck/connections/google-business/reviews/${reviewId}/reply`,
        { method: 'POST', body: JSON.stringify({ replyText, connectionId }) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
    },
  });
}

export function useDraftGoogleReviewReply() {
  return useMutation({
    mutationFn: ({ reviewId, connectionId }: { reviewId: string; connectionId?: string }) =>
      api<{ success: boolean; data: { draftText: string; source: string } }>(
        `/social-deck/connections/google-business/reviews/${reviewId}/draft`,
        { method: 'POST', body: JSON.stringify({ connectionId }) },
      ),
  });
}

export function useSimulateGoogleReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { reviewerName: string; starRating: number; comment?: string; connectionId?: string }) =>
      api<{ success: boolean; message: string; data: { review: GoogleReview } }>(
        '/social-deck/connections/google-business/reviews/simulate',
        { method: 'POST', body: JSON.stringify(body) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
    },
  });
}

export interface GooglePlaceSearchResult {
  placeId: string;
  name: string;
  address: string;
  rating: number;
  userRatingsTotal: number;
  reviewUrl: string;
  mapUrl: string;
}

export interface DiscoveredGoogleLocation {
  source: string;
  locationId?: string;
  name: string;
  address: string;
  phone?: string;
  website?: string;
  placeId?: string;
  rating?: number;
  totalReviews?: number;
  reviewUrl?: string;
  mapUrl?: string;
}

export function useSearchGooglePlaces(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ['googlePlacesSearch', trimmed],
    queryFn: () =>
      api<{ success: boolean; data: { places: GooglePlaceSearchResult[] } }>(
        `/social-deck/connections/google-business/search?query=${encodeURIComponent(trimmed)}`,
      ),
    enabled: trimmed.length >= 2,
    staleTime: 60000,
  });
}

export function useDiscoverGoogleLocations(connectionId?: string) {
  return useQuery({
    queryKey: ['googleDiscoverLocations', connectionId],
    queryFn: () =>
      api<{
        success: boolean;
        data: {
          accountName: string;
          locations: DiscoveredGoogleLocation[];
        };
      }>(
        `/social-deck/connections/google-business/discover${connectionId ? `?connectionId=${connectionId}` : ''}`,
      ),
  });
}

export function useLinkGooglePlaceId() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ connectionId, placeId }: { connectionId: string; placeId: string }) =>
      api<{ success: boolean; message: string; data: { connection: any } }>(
        '/social-deck/connections/google-business/link-place',
        { method: 'POST', body: JSON.stringify({ connectionId, placeId }) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.googleBusinessConfig });
      qc.invalidateQueries({ queryKey: keys.googleBusinessLocations });
      qc.invalidateQueries({ queryKey: keys.googleBusinessReviews });
    },
  });
}

// ── YouTube Channel Planner, Analytics & Per-Channel API Keys ─────────────────

export type YouTubePrivacyStatus = 'private' | 'unlisted' | 'public';

export type YouTubeStudioPost = {
  id: string;
  title: string;
  content: string;
  description: string;
  images?: string[];
  videoUrl: string | null;
  category?: string;
  tags: string[];
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  privacyStatus: YouTubePrivacyStatus;
  publishAt: string | null;
  targetConnectionIds: string[];
  results: Array<{
    connectionId?: string;
    connectionType?: string;
    connectionName: string;
    status: string;
    externalId?: string;
    externalUrl?: string;
    error?: string;
    publishedAt?: string;
  }>;
  source?: string;
  clientRef?: string;
  createdAt: string;
  updatedAt: string;
};

export type ChannelStudioPost = YouTubeStudioPost;

export type ChannelAnalyticsItem = {
  id?: string;
  videoId?: string;
  postId?: string | null;
  seriesId?: string | null;
  title: string;
  thumbnailUrl?: string | null;
  publishedAt: string | null;
  privacyStatus: YouTubePrivacyStatus;
  publishAt?: string | null;
  mediaType?: string | null;
  viewCount: number | null;
  reachCount?: number | null;
  likeCount: number | null;
  commentCount: number | null;
  shareCount?: number | null;
  saveCount?: number | null;
  unavailable?: string[];
  error?: string;
  url: string | null;
  studioUrl?: string;
};

export type ChannelAnalyticsData = {
  channel: {
    id: string;
    type?: string;
    name: string;
    youtubeChannelId?: string | null;
    youtubeChannelTitle?: string;
  };
  since?: string;
  warning?: string;
  summary: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    videoCount: number;
  };
  videos: ChannelAnalyticsItem[];
};

export type ChannelApiKey = {
  id: string;
  connectionId: string;
  name: string;
  keyPrefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  createdAt: string;
};

export function useChannelPosts(connectionId: string, month?: string, clientRef?: string) {
  return useQuery({
    queryKey: ['social-deck', 'channel-posts', connectionId, month || 'all', clientRef || ''],
    queryFn: () => {
      const params = new URLSearchParams();
      if (month) params.set('month', month);
      if (clientRef?.trim()) params.set('clientRef', clientRef.trim());
      const qs = params.toString();
      return api<{ success: boolean; data: { posts: ChannelStudioPost[] } }>(
        `/social-deck/connections/${connectionId}/posts${qs ? `?${qs}` : ''}`,
      );
    },
    enabled: !!connectionId,
  });
}

export function useChannelPostsInfinite(
  connectionId: string,
  { clientRef, limit = 20, enabled = true }: { clientRef?: string; limit?: number; enabled?: boolean } = {},
) {
  return useInfiniteQuery({
    queryKey: ['social-deck', 'channel-posts-page', connectionId, clientRef || '', limit],
    initialPageParam: null as string | null,
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams({ order: 'newest', limit: String(limit) });
      if (pageParam) params.set('cursor', pageParam);
      if (clientRef?.trim()) params.set('clientRef', clientRef.trim());
      return api<{
        success: boolean;
        data: { posts: ChannelStudioPost[]; page: { nextCursor: string | null; hasMore: boolean } };
      }>(`/social-deck/connections/${connectionId}/posts?${params.toString()}`);
    },
    getNextPageParam: (lastPage) =>
      lastPage.data.page.hasMore ? lastPage.data.page.nextCursor : undefined,
    enabled: !!connectionId && enabled,
  });
}

export function useCreateChannelPost(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      title: string;
      description?: string;
      images?: string[];
      category?: string;
      tags?: string[];
      videoUrl?: string;
      file?: File | null;
      privacyStatus?: YouTubePrivacyStatus;
      scheduledAt?: string | null;
      publishAt?: string | null;
      publishNow?: boolean;
      clientRef?: string;
      onProgress?: (pct: number) => void;
    }) => {
      if (input.file) {
        const fd = new FormData();
        fd.append('file', input.file);
        fd.append('title', input.title);
        if (input.description !== undefined) fd.append('description', input.description);
        if (input.images?.length) fd.append('images', JSON.stringify(input.images));
        if (input.category) fd.append('category', input.category);
        if (input.tags?.length) fd.append('tags', JSON.stringify(input.tags));
        if (input.privacyStatus) fd.append('privacyStatus', input.privacyStatus);
        if (input.scheduledAt) fd.append('scheduledAt', input.scheduledAt);
        if (input.publishAt) fd.append('publishAt', input.publishAt);
        if (input.publishNow) fd.append('publishNow', 'true');
        if (input.clientRef?.trim()) fd.append('clientRef', input.clientRef.trim());
        return apiUploadWithProgress<{ success: boolean; message: string; data: { post: ChannelStudioPost } }>(
          `/social-deck/connections/${connectionId}/posts`,
          fd,
          input.onProgress,
        );
      }

      const { onProgress: _ignored, file: _f, ...body } = input;
      return api<{ success: boolean; message: string; data: { post: ChannelStudioPost } }>(
        `/social-deck/connections/${connectionId}/posts`,
        { method: 'POST', body: JSON.stringify(body) },
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts-page', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-analytics', connectionId] });
      qc.invalidateQueries({ queryKey: keys.posts });
    },
  });
}

export function useUpdateChannelPost(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      postId: string;
      title?: string;
      description?: string;
      images?: string[];
      category?: string;
      tags?: string[];
      videoUrl?: string | null;
      file?: File | null;
      privacyStatus?: YouTubePrivacyStatus;
      scheduledAt?: string | null;
      publishAt?: string | null;
      markAsPosted?: boolean;
      externalUrl?: string;
      externalId?: string;
      clientRef?: string;
      onProgress?: (pct: number) => void;
    }) => {
      const { postId, file, onProgress, ...body } = input;
      if (file) {
        const fd = new FormData();
        fd.append('file', file);
        if (body.title !== undefined) fd.append('title', body.title);
        if (body.description !== undefined) fd.append('description', body.description);
        if (body.images) fd.append('images', JSON.stringify(body.images));
        if (body.category) fd.append('category', body.category);
        if (body.tags?.length) fd.append('tags', JSON.stringify(body.tags));
        if (body.privacyStatus) fd.append('privacyStatus', body.privacyStatus);
        if (body.scheduledAt) fd.append('scheduledAt', body.scheduledAt);
        if (body.publishAt) fd.append('publishAt', body.publishAt);
        if (body.clientRef !== undefined) fd.append('clientRef', body.clientRef);
        return apiUploadWithProgress<{ success: boolean; message: string; data: { post: ChannelStudioPost } }>(
          `/social-deck/connections/${connectionId}/posts/${postId}`,
          fd,
          onProgress,
          'PUT',
        );
      }

      return api<{ success: boolean; message: string; data: { post: ChannelStudioPost } }>(
        `/social-deck/connections/${connectionId}/posts/${postId}`,
        { method: 'PUT', body: JSON.stringify(body) },
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts-page', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-analytics', connectionId] });
      qc.invalidateQueries({ queryKey: keys.posts });
    },
  });
}

export function useDeleteChannelPost(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) =>
      api<{ success: boolean; message: string }>(
        `/social-deck/connections/${connectionId}/posts/${postId}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts-page', connectionId] });
      qc.invalidateQueries({ queryKey: keys.posts });
    },
  });
}

export function usePublishChannelPost(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      postId: string;
      file?: File | null;
      privacyStatus?: YouTubePrivacyStatus;
      publishAt?: string | null;
      onProgress?: (pct: number) => void;
    }) => {
      if (input.file) {
        const fd = new FormData();
        fd.append('file', input.file);
        if (input.privacyStatus) fd.append('privacyStatus', input.privacyStatus);
        if (input.publishAt) fd.append('publishAt', input.publishAt);
        return apiUploadWithProgress<{ success: boolean; message: string; data: { post: ChannelStudioPost } }>(
          `/social-deck/connections/${connectionId}/posts/${input.postId}/publish`,
          fd,
          input.onProgress,
        );
      }

      return api<{ success: boolean; message: string; data: { post: ChannelStudioPost } }>(
        `/social-deck/connections/${connectionId}/posts/${input.postId}/publish`,
        {
          method: 'POST',
          body: JSON.stringify({
            privacyStatus: input.privacyStatus,
            publishAt: input.publishAt,
          }),
        },
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-posts-page', connectionId] });
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-analytics', connectionId] });
      qc.invalidateQueries({ queryKey: keys.posts });
    },
  });
}

export function useChannelAnalytics(connectionId: string, type: string, days = 30) {
  const isYouTube = type === 'youtube';
  return useQuery({
    queryKey: ['social-deck', 'channel-analytics', connectionId, type, isYouTube ? 'all' : days],
    queryFn: () =>
      api<{ success: boolean; data: ChannelAnalyticsData }>(
        isYouTube
          ? `/social-deck/connections/${connectionId}/youtube/analytics`
          : `/social-deck/connections/${connectionId}/analytics?days=${days}`,
      ),
    enabled: !!connectionId && (isYouTube || type === 'facebook' || type === 'instagram'),
  });
}

export function useChannelApiKeys(connectionId: string) {
  return useQuery({
    queryKey: ['social-deck', 'channel-api-keys', connectionId],
    queryFn: () =>
      api<{ success: boolean; data: { apiKeys: ChannelApiKey[] } }>(
        `/social-deck/connections/${connectionId}/api-keys`,
      ),
    enabled: !!connectionId,
  });
}

export function useCreateChannelApiKey(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string }) =>
      api<{ success: boolean; message: string; data: { apiKey: ChannelApiKey; rawKey: string } }>(
        `/social-deck/connections/${connectionId}/api-keys`,
        { method: 'POST', body: JSON.stringify(body) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-api-keys', connectionId] });
    },
  });
}

export function useRevokeChannelApiKey(connectionId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (keyId: string) =>
      api<{ success: boolean; message: string }>(
        `/social-deck/connections/${connectionId}/api-keys/${keyId}`,
        { method: 'DELETE' },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'channel-api-keys', connectionId] });
    },
  });
}

export function useAccountApiKeys() {
  return useQuery({
    queryKey: ['social-deck', 'account-api-keys'],
    queryFn: () =>
      api<{ success: boolean; data: { apiKeys: ChannelApiKey[] } }>('/social-deck/api-keys'),
  });
}

export function useCreateAccountApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string }) =>
      api<{ success: boolean; message: string; data: { apiKey: ChannelApiKey; rawKey: string } }>(
        '/social-deck/api-keys',
        { method: 'POST', body: JSON.stringify(body) },
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'account-api-keys'] });
    },
  });
}

export function useRevokeAccountApiKey() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (keyId: string) =>
      api<{ success: boolean; message: string }>(`/social-deck/api-keys/${keyId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['social-deck', 'account-api-keys'] });
    },
  });
}



