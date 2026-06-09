import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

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
      .from('profile-images')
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
      .from('profile-images')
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
      .from('profile-images')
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
      .from('profile-images')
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
      .from('profile-images')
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
