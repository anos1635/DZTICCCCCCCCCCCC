import { useState, useEffect } from 'react';
import { supabase, Video, uploadVideo, uploadThumbnail, deleteVideoFile, deleteThumbnailFile } from '../lib/supabase';
import { Save, X, Upload, Video as VideoIcon, Image as ImageIcon } from 'lucide-react';

interface VideoEditorProps {
  video: Video | null;
  onSave: () => void;
  onCancel: () => void;
}

export default function VideoEditor({ video, onSave, onCancel }: VideoEditorProps) {
  const [formData, setFormData] = useState({
    title: '',
    thumbnail_image: '',
    video_link: '',
    thumbnail_path: '',
    video_path: '',
    description: '',
    published_at: new Date().toISOString().slice(0, 16)
  });
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  useEffect(() => {
    if (video) {
      setFormData({
        title: video.title,
        thumbnail_image: video.thumbnail_image,
        video_link: video.video_link,
        thumbnail_path: video.thumbnail_path || '',
        video_path: video.video_path || '',
        description: video.description,
        published_at: new Date(video.published_at).toISOString().slice(0, 16)
      });
    }
  }, [video]);

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingVideo(true);
    const videoUrl = await uploadVideo(file);
    if (videoUrl) {
      setVideoFile(file);
      setFormData({ ...formData, video_path: videoUrl, video_link: '' });
    }
    setUploadingVideo(false);
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingThumbnail(true);
    const thumbnailUrl = await uploadThumbnail(file);
    if (thumbnailUrl) {
      setThumbnailFile(file);
      setFormData({ ...formData, thumbnail_path: thumbnailUrl, thumbnail_image: '' });
    }
    setUploadingThumbnail(false);
  };

  const handleRemoveVideo = async () => {
    if (formData.video_path) {
      await deleteVideoFile(formData.video_path);
    }
    setVideoFile(null);
    setFormData({ ...formData, video_path: '' });
  };

  const handleRemoveThumbnail = async () => {
    if (formData.thumbnail_path) {
      await deleteThumbnailFile(formData.thumbnail_path);
    }
    setThumbnailFile(null);
    setFormData({ ...formData, thumbnail_path: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const dataToSave = {
      title: formData.title,
      description: formData.description,
      published_at: formData.published_at,
      thumbnail_image: formData.thumbnail_path || formData.thumbnail_image,
      video_link: formData.video_path || formData.video_link,
      thumbnail_path: formData.thumbnail_path || null,
      video_path: formData.video_path || null
    };

    if (video) {
      const { error } = await supabase
        .from('videos')
        .update(dataToSave)
        .eq('id', video.id);

      if (!error) onSave();
    } else {
      const { error } = await supabase
        .from('videos')
        .insert([dataToSave]);

      if (!error) onSave();
    }

    setSaving(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {video ? 'Modifier la vidéo' : 'Nouvelle vidéo'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-600 hover:text-gray-800"
            >
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Titre *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Image miniature *
              </label>

              {formData.thumbnail_path || formData.thumbnail_image ? (
                <div className="relative group">
                  <img
                    src={formData.thumbnail_path || formData.thumbnail_image}
                    alt="Thumbnail"
                    className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveThumbnail}
                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div
                    onClick={() => document.getElementById('thumbnail-upload')?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition"
                  >
                    {uploadingThumbnail ? (
                      <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-3" />
                        <p className="text-sm text-gray-600">Téléchargement...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <ImageIcon size={48} className="text-gray-400 mb-3" />
                        <Upload size={24} className="text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600 mb-1">
                          Télécharger depuis la galerie
                        </p>
                        <p className="text-xs text-gray-500">
                          JPG, JPEG, PNG (max 10MB)
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    id="thumbnail-upload"
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={handleThumbnailUpload}
                    className="hidden"
                    disabled={uploadingThumbnail}
                  />

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">ou</span>
                    </div>
                  </div>

                  <input
                    type="url"
                    value={formData.thumbnail_image}
                    onChange={(e) => setFormData({ ...formData, thumbnail_image: e.target.value, thumbnail_path: '' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ou entrez une URL d'image"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vidéo *
              </label>

              {formData.video_path || formData.video_link ? (
                <div className="relative group">
                  <div className="relative w-full h-64 bg-gray-100 rounded-lg border-2 border-gray-200">
                    {formData.video_path ? (
                      <video
                        src={formData.video_path}
                        className="w-full h-full object-cover rounded-lg"
                        controls
                      />
                    ) : (
                      <iframe
                        src={formData.video_link}
                        className="w-full h-full rounded-lg"
                        allowFullScreen
                      />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div
                    onClick={() => document.getElementById('video-upload')?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition"
                  >
                    {uploadingVideo ? (
                      <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-3" />
                        <p className="text-sm text-gray-600">Téléchargement...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <VideoIcon size={48} className="text-gray-400 mb-3" />
                        <Upload size={24} className="text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600 mb-1">
                          Télécharger depuis la galerie
                        </p>
                        <p className="text-xs text-gray-500">
                          MP4, MOV, AVI, WEBM, MKV (max 500MB)
                        </p>
                      </div>
                    )}
                  </div>
                  <input
                    id="video-upload"
                    type="file"
                    accept=".mp4,.mov,.avi,.webm,.mkv"
                    onChange={handleVideoUpload}
                    className="hidden"
                    disabled={uploadingVideo}
                  />

                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">ou</span>
                    </div>
                  </div>

                  <input
                    type="url"
                    value={formData.video_link}
                    onChange={(e) => setFormData({ ...formData, video_link: e.target.value, video_path: '' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Ou entrez une URL YouTube embed"
                  />
                  {formData.video_link && (
                    <p className="text-xs text-gray-500">
                      Format: https://www.youtube.com/embed/VIDEO_ID
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date de publication
              </label>
              <input
                type="datetime-local"
                value={formData.published_at}
                onChange={(e) => setFormData({ ...formData, published_at: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:bg-gray-400"
              >
                <Save size={18} />
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
