// Checks whether the DailyChess_12 YouTube channel is live and lists its recent uploads.
import { createServerFn } from "@tanstack/react-start";

const YOUTUBE_CHANNEL_ID = "UC8W92XBMdu20Z0tKBbwsaWA"; // @DailyChess_12

export type YoutubeLiveStatus = {
  isLive: boolean;
  videoId: string | null;
  viewerCount: number;
  channelTitle?: string;
  recentVideos: { id: string; title: string; thumbnail: string | undefined; publishedAt: string }[];
  error?: string;
};

type YoutubeSearchItem = {
  id: { videoId: string };
  snippet: {
    title: string;
    publishedAt: string;
    thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
  };
};

export const youtubeLiveCheck = createServerFn({ method: "GET" }).handler(
  async (): Promise<YoutubeLiveStatus> => {
    const YOUTUBE_API_KEY = process.env["YOUTUBE_API_KEY"];

    if (!YOUTUBE_API_KEY) {
      // Graceful fallback when no API key is configured.
      return {
        isLive: false,
        videoId: null,
        viewerCount: 0,
        channelTitle: "DailyChess_12",
        recentVideos: [],
        error: "YouTube API key not configured",
      };
    }

    try {
      // 1. Check for live streams
      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${YOUTUBE_CHANNEL_ID}&eventType=live&type=video&key=${YOUTUBE_API_KEY}`;
      const searchRes = await fetch(searchUrl);
      const searchData = (await searchRes.json()) as { items?: YoutubeSearchItem[] };

      let isLive = false;
      let liveVideoId: string | null = null;
      let viewerCount = 0;

      const liveItem = searchData.items?.[0];
      if (liveItem) {
        isLive = true;
        liveVideoId = liveItem.id.videoId;

        // Get live viewer count
        const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=liveStreamingDetails,statistics&id=${liveVideoId}&key=${YOUTUBE_API_KEY}`;
        const videoRes = await fetch(videoUrl);
        const videoData = (await videoRes.json()) as {
          items?: { liveStreamingDetails?: { concurrentViewers?: string } }[];
        };
        const details = videoData.items?.[0]?.liveStreamingDetails;
        if (videoData.items && videoData.items.length > 0) {
          viewerCount = parseInt(details?.concurrentViewers || "0", 10);
        }
      }

      // 2. Get recent uploads
      const uploadsUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&channelId=${YOUTUBE_CHANNEL_ID}&order=date&maxResults=6&type=video&key=${YOUTUBE_API_KEY}`;
      const uploadsRes = await fetch(uploadsUrl);
      const uploadsData = (await uploadsRes.json()) as { items?: YoutubeSearchItem[] };

      const recentVideos = (uploadsData.items || []).map((item) => ({
        id: item.id.videoId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.medium?.url,
        publishedAt: item.snippet.publishedAt,
      }));

      return { isLive, videoId: liveVideoId, viewerCount, channelTitle: "DailyChess_12", recentVideos };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      console.error("YouTube API error:", errorMessage);
      return { isLive: false, videoId: null, viewerCount: 0, recentVideos: [], error: errorMessage };
    }
  },
);
