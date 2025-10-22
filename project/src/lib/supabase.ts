import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://humkzwkesjizriiboetj.supabase.co';
const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh1bWt6d2tlc2ppenJpaWJvZXRqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA3MjE4MzEsImV4cCI6MjA3NjI5NzgzMX0.Pf-jIS-ilpC9ZyH_0DggKo3p2Dlux1O6mTgszTUIFl8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Article {
  id: string;
  title: string;
  slug: string;
  author: string;
  category: string;
  summary: string;
  main_image: string | null;
  gallery: string[];
  video_embed: string | null;
  content: string;
  published_at: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Video {
  id: string;
  title: string;
  thumbnail_image: string;
  video_link: string;
  video_path?: string;
  thumbnail_path?: string;
  description: string;
  published_at: string;
  created_at: string;
}

export const CATEGORIES = [
  'Télécom',
  'Intelligence Artificielle',
  'Mobile et Smartphone',
  'Divers'
] as const;

export type Category = typeof CATEGORIES[number];

export async function uploadMedia(file: File): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error } = await supabase.storage
    .from('media_articles')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  const { data } = supabase.storage
    .from('media_articles')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function deleteMedia(url: string): Promise<boolean> {
  try {
    const fileName = url.split('/').pop();
    if (!fileName) return false;

    const { error } = await supabase.storage
      .from('media_articles')
      .remove([fileName]);

    return !error;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}

export async function uploadVideo(file: File): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error } = await supabase.storage
    .from('videos')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  const { data } = supabase.storage
    .from('videos')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function uploadThumbnail(file: File): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error } = await supabase.storage
    .from('thumbnails')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false
    });

  if (error) {
    console.error('Upload error:', error);
    return null;
  }

  const { data } = supabase.storage
    .from('thumbnails')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function deleteVideoFile(path: string): Promise<boolean> {
  try {
    const fileName = path.split('/').pop();
    if (!fileName) return false;

    const { error } = await supabase.storage
      .from('videos')
      .remove([fileName]);

    return !error;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}

export async function deleteThumbnailFile(path: string): Promise<boolean> {
  try {
    const fileName = path.split('/').pop();
    if (!fileName) return false;

    const { error } = await supabase.storage
      .from('thumbnails')
      .remove([fileName]);

    return !error;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}
