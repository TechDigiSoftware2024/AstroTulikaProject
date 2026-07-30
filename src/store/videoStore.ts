import { create } from 'zustand';
import { supabase } from '../lib/supabaseClient';

export interface Video {
  id: string;
  title: string;
  type: 'youtube' | 'instagram';
  videoId: string;
  url: string;
  created_at: string;
  
}

interface VideoStore {
  videos: Video[];
  fetchVideos: () => Promise<void>;
  addVideo: (title: string, type: 'youtube' | 'instagram', url: string) => Promise<{ ok: boolean; message?: string }>;
  deleteVideo: (id: string) => Promise<void>;
  editVideo: (
    id: string,
    title: string,
    type: 'youtube' | 'instagram',
    url: string
  ) => Promise<{ ok: boolean; message?: string }>;
}

function extractYouTubeId(url: string): string {
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : '';
}

export const useVideoStore = create<VideoStore>((set, get) => ({
  videos: [],

  // ✅ FETCH
  fetchVideos: async () => {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const formatted = data.map((v: any) => ({
        ...v,
        videoId: v.video_id,
      }));
      set({ videos: formatted });
    }
  },

  // ✅ ADD
  addVideo: async (title, type, url) => {
    if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
      return {
        ok: false,
        message: 'Supabase env missing in build. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY then rebuild.',
      };
    }

    const videoId = type === 'youtube' ? extractYouTubeId(url) : '';
    if (type === 'youtube' && !videoId) {
      return { ok: false, message: 'Invalid YouTube URL' };
    }

    const { error } = await supabase.from('videos').insert([
      {
        title,
        type,
        video_id: videoId,
        url,
      },
    ]);

    if (error) {
      console.error('Add video error:', error);
      return { ok: false, message: error.message || 'Failed to save video (check Supabase RLS)' };
    }

    await get().fetchVideos();
    return { ok: true };
  },

  // ✅ DELETE
  deleteVideo: async (id) => {
    const { error } = await supabase.from('videos').delete().eq('id', id);
    if (error) console.error('Delete video error:', error);
    await get().fetchVideos();
  },

  editVideo: async (id, title, type, url) => {
    const videoId = type === 'youtube' ? extractYouTubeId(url) : '';

    if (type === 'youtube' && !videoId) {
      return { ok: false, message: 'Invalid YouTube URL' };
    }

    const { error } = await supabase
      .from('videos')
      .update({
        title,
        type,
        video_id: videoId,
        url,
      })
      .eq('id', id);

    if (error) {
      console.error('Edit video error:', error);
      return { ok: false, message: error.message || 'Failed to update video (check Supabase RLS)' };
    }

    await get().fetchVideos();
    return { ok: true };
  },
}));