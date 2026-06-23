import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabaseStorageBucket = import.meta.env.VITE_SUPABASE_BUCKET || 'profile-images';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const storagePublicUrlRegex = /https?:\/\/[^\/]+\/storage\/v1\/object\/public\/([^\/]+)\/(.+)/;
const storageSignedUrlRegex = /https?:\/\/[^\/]+\/storage\/v1\/object\/sign\/([^\/]+)\/(.+)/;

const parseStorageUrl = (value) => {
  if (!value || typeof value !== 'string') return { bucket: null, path: null };
  if (value.startsWith('blob:') || value.startsWith('data:')) return { bucket: null, path: null };

  const publicMatch = value.match(storagePublicUrlRegex);
  if (publicMatch?.[1] && publicMatch?.[2]) {
    return { bucket: publicMatch[1], path: publicMatch[2] };
  }

  const signedMatch = value.match(storageSignedUrlRegex);
  if (signedMatch?.[1] && signedMatch?.[2]) {
    return { bucket: signedMatch[1], path: signedMatch[2] };
  }

  if (!value.startsWith('http')) {
    return { bucket: supabaseStorageBucket, path: value.replace(/^\/+/, '') };
  }

  return { bucket: null, path: null };
};

export const resolveStorageImageUrl = async (imageRef, expiresIn = 3600) => {
  if (!imageRef || typeof imageRef !== 'string') return imageRef;
  if (imageRef.startsWith('data:')) return imageRef;

  const { bucket, path } = parseStorageUrl(imageRef);
  if (!path) return imageRef;

  const storageBucket = bucket || supabaseStorageBucket;
  const normalizedPath = path.split('?')[0];

  const { data, error } = await supabase.storage
    .from(storageBucket)
    .createSignedUrl(normalizedPath, expiresIn);

  if (error || !data?.signedUrl) {
    const publicData = supabase.storage.from(storageBucket).getPublicUrl(normalizedPath);
    return publicData?.data?.publicUrl || imageRef;
  }

  return data.signedUrl;
};

// Upload profile image to Supabase Storage
export const uploadProfileImage = async (userId, file) => {
  try {
    if (!userId) {
      throw new Error('User ID é necessário para fazer upload de imagem');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}-${Date.now()}.${fileExt}`;
    const filePath = fileName;

    // Fazer upload do arquivo
    const { data, error } = await supabase.storage
      .from(supabaseStorageBucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Storage upload error:', error);
      throw error;
    }

    // Obter URL pública
    const { data: publicData } = supabase.storage
      .from(supabaseStorageBucket)
      .getPublicUrl(filePath);

    if (!publicData?.publicUrl) {
      throw new Error('Não foi possível gerar URL pública da imagem');
    }

    console.log('Image uploaded successfully:', publicData.publicUrl);
    return publicData.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw new Error(`Erro ao fazer upload: ${error.message || 'Desconhecido'}`);
  }
};

// Delete profile image from Supabase Storage
export const deleteProfileImage = async (filePath) => {
  try {
    const { error } = await supabase.storage
      .from(supabaseStorageBucket)
      .remove([filePath]);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting image:', error);
    throw error;
  }
};

// Upload product image to Supabase Storage
export const uploadProductImage = async (productId, file) => {
  try {
    if (!productId) {
      throw new Error('Product ID é necessário para fazer upload de imagem');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `product-${productId}-${Date.now()}.${fileExt}`;
    const filePath = fileName;

    // Fazer upload do arquivo
    const { data, error } = await supabase.storage
      .from(supabaseStorageBucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Storage upload error:', error);
      throw error;
    }

    // Obter URL pública
    const { data: publicData } = supabase.storage
      .from(supabaseStorageBucket)
      .getPublicUrl(filePath);

    if (!publicData?.publicUrl) {
      throw new Error('Não foi possível gerar URL pública da imagem');
    }

    console.log('Product image uploaded successfully:', publicData.publicUrl);
    return publicData.publicUrl;
  } catch (error) {
    console.error('Error uploading product image:', error);
    throw new Error(`Erro ao fazer upload: ${error.message || 'Desconhecido'}`);
  }
};

// Upload payment receipt to Supabase Storage
export const uploadPaymentReceipt = async (orderId, file) => {
  try {
    if (!orderId) {
      throw new Error('Order ID é necessário para fazer upload de comprovante');
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `receipt-${orderId}-${Date.now()}.${fileExt}`;
    const filePath = fileName;

    // Fazer upload do arquivo
    const { data, error } = await supabase.storage
      .from(supabaseStorageBucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Storage upload error:', error);
      throw error;
    }

    // Obter URL pública
    const { data: publicData } = supabase.storage
      .from(supabaseStorageBucket)
      .getPublicUrl(filePath);

    if (!publicData?.publicUrl) {
      throw new Error('Não foi possível gerar URL pública do comprovante');
    }

    console.log('Receipt uploaded successfully:', publicData.publicUrl);
    return publicData.publicUrl;
  } catch (error) {
    console.error('Error uploading receipt:', error);
    throw new Error(`Erro ao fazer upload: ${error.message || 'Desconhecido'}`);
  }
};
