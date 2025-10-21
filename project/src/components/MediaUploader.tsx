import { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Video as VideoIcon } from 'lucide-react';
import { uploadMedia } from '../lib/supabase';

interface MediaUploaderProps {
  type: 'image' | 'video';
  currentUrl?: string;
  onUploadComplete: (url: string) => void;
  onRemove?: () => void;
  label?: string;
}

export default function MediaUploader({
  type,
  currentUrl,
  onUploadComplete,
  onRemove,
  label
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptedTypes = type === 'image'
    ? '.jpg,.jpeg,.png'
    : '.mp4';

  const maxSize = type === 'image' ? 5 * 1024 * 1024 : 50 * 1024 * 1024;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    if (file.size > maxSize) {
      setError(`Le fichier est trop volumineux. Taille max: ${maxSize / 1024 / 1024}MB`);
      return;
    }

    const validTypes = type === 'image'
      ? ['image/jpeg', 'image/jpg', 'image/png']
      : ['video/mp4'];

    if (!validTypes.includes(file.type)) {
      setError(`Type de fichier non valide. Types acceptés: ${acceptedTypes}`);
      return;
    }

    setUploading(true);

    try {
      const url = await uploadMedia(file);
      if (url) {
        onUploadComplete(url);
      } else {
        setError('Échec du téléchargement. Veuillez réessayer.');
      }
    } catch (err) {
      setError('Une erreur s\'est produite lors du téléchargement.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      {currentUrl ? (
        <div className="relative group">
          {type === 'image' ? (
            <img
              src={currentUrl}
              alt="Uploaded media"
              className="w-full h-48 object-cover rounded-lg border-2 border-gray-200"
            />
          ) : (
            <div className="relative w-full h-48 bg-gray-100 rounded-lg border-2 border-gray-200 flex items-center justify-center">
              <VideoIcon size={48} className="text-gray-400" />
              <video
                src={currentUrl}
                className="absolute inset-0 w-full h-full object-cover rounded-lg"
                controls
              />
            </div>
          )}

          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={16} />
            </button>
          )}
        </div>
      ) : (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition"
        >
          {uploading ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-3" />
              <p className="text-sm text-gray-600">Téléchargement en cours...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {type === 'image' ? (
                <ImageIcon size={48} className="text-gray-400 mb-3" />
              ) : (
                <VideoIcon size={48} className="text-gray-400 mb-3" />
              )}
              <Upload size={24} className="text-gray-400 mb-2" />
              <p className="text-sm text-gray-600 mb-1">
                Cliquez pour télécharger un {type === 'image' ? 'image' : 'vidéo'}
              </p>
              <p className="text-xs text-gray-500">
                {acceptedTypes} (max {maxSize / 1024 / 1024}MB)
              </p>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes}
        onChange={handleFileSelect}
        className="hidden"
        disabled={uploading}
      />

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">
          {error}
        </p>
      )}
    </div>
  );
}
