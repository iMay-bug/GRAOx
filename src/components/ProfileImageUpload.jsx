import React, { useState, useEffect } from 'react';
import { Upload, X, Loader } from 'lucide-react';
import { uploadProfileImage, resolveStorageImageUrl } from '../lib/supabase';

export const ProfileImageUpload = ({ userId, currentImage, onImageChange }) => {
  const [preview, setPreview] = useState(currentImage || null);
  const [localPreview, setLocalPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const revokeLocalPreview = () => {
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
      setLocalPreview(null);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      setError('Por favor, selecione uma imagem válida (JPG, PNG ou GIF)');
      return;
    }

    // Validar tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Arquivo muito grande. Máximo 5MB');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // Mostrar preview local imediatamente
      const objectUrl = URL.createObjectURL(file);
      revokeLocalPreview();
      setLocalPreview(objectUrl);
      setPreview(objectUrl);

      // Validar que temos um userId
      if (!userId) {
        throw new Error('Erro: ID do usuário não encontrado');
      }

      // Upload para Supabase Storage
      console.log('Iniciando upload para userId:', userId);
      const imageUrl = await uploadProfileImage(userId, file);
      console.log('Upload bem-sucedido:', imageUrl);
      
      onImageChange(imageUrl);
      setError(null);
    } catch (err) {
      const errorMessage = err.message || 'Erro desconhecido ao fazer upload';
      console.error('Upload error:', err);
      setError(`${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    if (!currentImage) {
      setPreview(localPreview || null);
    } else if (currentImage.startsWith('data:') || currentImage.startsWith('blob:')) {
      setPreview(currentImage);
    } else {
      const loadUrl = async () => {
        try {
          const resolvedUrl = await resolveStorageImageUrl(currentImage);
          if (isMounted) {
            if (resolvedUrl) {
              setPreview(resolvedUrl);
            } else {
              setPreview(currentImage);
            }
          }
        } catch (err) {
          if (isMounted) {
            setPreview(localPreview || currentImage);
          }
        }
      };

      loadUrl();
    }

    return () => {
      isMounted = false;
    };
  }, [currentImage, localPreview]);

  useEffect(() => {
    return () => {
      revokeLocalPreview();
    };
  }, []);

  const handleRemoveImage = () => {
    revokeLocalPreview();
    setPreview(null);
    onImageChange(null);
  };

  return (
    <div className="space-y-4">
      <label className="block text-sm font-semibold text-gray-900 dark:text-white">
        Foto de Perfil
      </label>

      <div className="flex items-center gap-4">
        {/* Preview da imagem */}
        <div className="relative">
          {preview ? (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                onError={() => setPreview(localPreview || null)}
                className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 dark:border-zinc-700"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                disabled={uploading}
                className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 disabled:opacity-50 transition"
                title="Remover imagem"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-zinc-800 flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-zinc-700">
              <Upload size={24} className="text-gray-400" />
            </div>
          )}
        </div>

        {/* Input de arquivo */}
        <div className="flex-1">
          <label className="block">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              disabled={uploading}
              className="hidden"
            />
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-semibold cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed">
              {uploading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Escolher Imagem
                </>
              )}
            </span>
          </label>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
            JPG, PNG ou GIF. Máximo 5MB.
          </p>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
          {error}
        </p>
      )}
    </div>
  );
};
