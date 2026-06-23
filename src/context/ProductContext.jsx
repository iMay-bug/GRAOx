import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, resolveStorageImageUrl, uploadPaymentReceipt } from '../lib/supabase';

const ProductContext = createContext();
const DEFAULT_PRODUCT_IMAGE = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop';

const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Sementes de Milho Premium',
    price: 245.90,
    shipping: 25.00,
    image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop',
    seller: 'Agro Premium',
    sellerName: 'João Silva',
    sellerImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    description: 'Sementes de milho híbrido de alta qualidade, ideal para plantio em clima tropical.',
    details: 'Embalagem: 20kg | Rendimento: 50 hectares | Ciclo: 120 dias',
    rating: 4.8,
    reviews: 2,
    sellerId: 'user-seller-001',
    comments: [
      { id: 'c-1', buyer: 'Carlos M.', rating: 5, text: 'Excelente qualidade! Recomendo.' },
      { id: 'c-2', buyer: 'Ana P.', rating: 4, text: 'Muito bom, chegou rápido.' },
    ],
  },
  {
    id: 'prod-2',
    name: 'Fertilizante NPK 10-10-10',
    price: 89.50,
    shipping: 15.00,
    image: 'https://images.unsplash.com/photo-1595429676514-55ac25d92efc?w=400&h=400&fit=crop',
    seller: 'Terra Verde',
    sellerName: 'Maria Santos',
    sellerImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    description: 'Fertilizante balanceado para melhor desenvolvimento das plantas.',
    details: 'Apresentação: Saco 25kg | Composição: Nitrogênio, Fósforo, Potássio | pH: 6.5-7.5',
    rating: 4.5,
    reviews: 1,
    sellerId: 'user-seller-002',
    comments: [
      { id: 'c-3', buyer: 'Pedro S.', rating: 4, text: 'Produto conforme esperado.' },
    ],
  },
  {
    id: 'prod-3',
    name: 'Defensivo Agrícola Especial',
    price: 120.00,
    shipping: 12.00,
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad576?w=400&h=400&fit=crop',
    seller: 'Agro Premium',
    sellerName: 'João Silva',
    sellerImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    description: 'Defensivo de amplo espectro para proteção contra pragas em geral.',
    details: 'Volume: 1L | Modo de uso: Pulverização | Validade: 24 meses',
    rating: 4.6,
    reviews: 2,
    sellerId: 'user-seller-001',
    comments: [
      { id: 'c-4', buyer: 'Felipe A.', rating: 5, text: 'Muito eficaz, meus pés de café estão saudáveis!' },
      { id: 'c-5', buyer: 'Lucia R.', rating: 5, text: 'Ótimo produto, proteção garantida.' },
    ],
  },
];

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync cart to localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Load products and comments (Supabase with LocalStorage fallback)
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        if (!supabase) throw new Error('Supabase client not initialized');

        // 1. Fetch products
        const { data: dbProducts, error: prodError } = await supabase
          .from('products')
          .select('*');

        if (prodError) throw prodError;

        // 2. Fetch comments
        const { data: dbComments, error: commError } = await supabase
          .from('comments')
          .select('*');

        const comments = dbComments || [];

        // 3. Map database structure to React state structure
        const mappedProducts = await Promise.all(dbProducts.map(async p => {
          const productComments = comments
            .filter(c => c.product_id === p.id)
            .map(c => ({
              id: c.id,
              buyer: c.buyer,
              rating: parseInt(c.rating),
              text: c.text,
            }));

          const resolvedImage = await resolveStorageImageUrl(p.image || DEFAULT_PRODUCT_IMAGE);
          const resolvedSellerImage = await resolveStorageImageUrl(p.seller_image || DEFAULT_PRODUCT_IMAGE);

          return {
            id: p.id,
            name: p.name,
            price: parseFloat(p.price),
            shipping: parseFloat(p.shipping),
            image: resolvedImage,
            seller: p.seller,
            sellerName: p.seller_name,
            sellerImage: resolvedSellerImage,
            description: p.description,
            details: p.details,
            rating: parseFloat(p.rating),
            reviews: parseInt(p.reviews),
            sellerId: p.seller_id,
            comments: productComments,
          };
        }));

        // Set state and sync local cache
        setProducts(mappedProducts);
        localStorage.setItem('cached_products', JSON.stringify(mappedProducts));
      } catch (err) {
        console.warn('Could not fetch products from Supabase, falling back to local cache:', err);
        
        // Fallback loading from local cache or MOCK
        const cached = localStorage.getItem('cached_products');
        if (cached) {
          setProducts(JSON.parse(cached));
        } else {
          setProducts(MOCK_PRODUCTS);
          localStorage.setItem('cached_products', JSON.stringify(MOCK_PRODUCTS));
        }
      }
    };

    fetchProducts();
  }, []);

  // Save new product
  const addProduct = async (product) => {
    const newId = Math.random().toString(36).substr(2, 9);
    
    // Use provided image or default
    const productImg = product.image || DEFAULT_PRODUCT_IMAGE;
    
    const newProductObj = {
      id: newId,
      name: product.name,
      price: parseFloat(product.price),
      shipping: parseFloat(product.shipping),
      image: productImg,
      seller: product.sellerEmail || 'vendedor@agro.com',
      sellerName: product.sellerName || 'Produtor',
      sellerImage: product.sellerImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      description: product.description || '',
      details: product.details || '',
      rating: 5.0,
      reviews: 0,
      sellerId: product.sellerId,
      comments: [],
    };

    try {
      if (supabase) {
        const { error } = await supabase.from('products').insert([{
          id: newId,
          name: product.name,
          price: parseFloat(product.price),
          shipping: parseFloat(product.shipping),
          image: productImg,
          seller_id: product.sellerId,
          seller_name: product.sellerName || 'Produtor',
          seller_email: product.sellerEmail || 'vendedor@agro.com',
          seller_image: product.sellerImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
          description: product.description || '',
          details: product.details || '',
          category: 'Produtos',
          rating: 5.0,
          reviews_count: 0,
          stock: 999,
          status: 'active',
        }]);

        if (error) throw error;
        console.log('✅ Produto salvo no Supabase:', newId);
      }
    } catch (err) {
      console.error('Erro ao salvar produto no Supabase:', err);
    }

    const updatedList = [...products, newProductObj];
    setProducts(updatedList);
    localStorage.setItem('cached_products', JSON.stringify(updatedList));
  };

  // Update existing product
  const updateProduct = async (id, updatedFields) => {
    try {
      if (supabase) {
        const updatePayload = {
          name: updatedFields.name,
          price: parseFloat(updatedFields.price),
          shipping: parseFloat(updatedFields.shipping),
          description: updatedFields.description,
          details: updatedFields.details,
        };

        if (updatedFields.image) {
          updatePayload.image = updatedFields.image;
        }

        const { error } = await supabase
          .from('products')
          .update(updatePayload)
          .eq('id', id);

        if (error) throw error;
      }
    } catch (err) {
      console.warn('Failed to update product in Supabase, updating locally:', err);
    }

    const updatedList = products.map(p => p.id === id ? { ...p, ...updatedFields, price: parseFloat(updatedFields.price), shipping: parseFloat(updatedFields.shipping) } : p);
    setProducts(updatedList);
    localStorage.setItem('cached_products', JSON.stringify(updatedList));
  };

  // Delete product
  const deleteProduct = async (id) => {
    try {
      if (supabase) {
        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', id);

        if (error) throw error;
      }
    } catch (err) {
      console.warn('Failed to delete product from Supabase, deleting locally:', err);
    }

    const updatedList = products.filter(p => p.id !== id);
    setProducts(updatedList);
    localStorage.setItem('cached_products', JSON.stringify(updatedList));
    
    // Remove from cart if deleted
    removeFromCart(id);
  };

  const getProductById = (id) => {
    return products.find(p => p.id === id);
  };

  const getSellerProducts = (sellerId) => {
    return products.filter(p => p.sellerId === sellerId);
  };

  // Cart operations
  const addToCart = (product, qty = 1, shippingMethod = 'system') => {
    let finalShipping = product.shipping;
    if (shippingMethod === 'company') {
      finalShipping = 15.00;
    } else if (shippingMethod === 'buyer') {
      finalShipping = 0.00;
    }

    const existingItem = cart.find(item => item.id === product.id && (item.shippingMethod || 'system') === shippingMethod);
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id && (item.shippingMethod || 'system') === shippingMethod
          ? { ...item, quantity: item.quantity + qty }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: qty, shippingMethod, shipping: finalShipping }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      setCart(cart.map(item =>
        item.id === productId
          ? { ...item, quantity }
          : item
      ));
    }
  };

  const updateCartShippingMethod = (productId, oldMethod, newMethod) => {
    const originalProduct = getProductById(productId);
    if (!originalProduct) return;

    let finalShipping = originalProduct.shipping;
    if (newMethod === 'company') {
      finalShipping = 15.00;
    } else if (newMethod === 'buyer') {
      finalShipping = 0.00;
    }

    const updatedCart = cart.map(item => {
      if (item.id === productId && (item.shippingMethod || 'system') === oldMethod) {
        return { ...item, shippingMethod: newMethod, shipping: finalShipping };
      }
      return item;
    });

    // Merge duplicates if they end up having the same shipping method
    const mergedCart = [];
    updatedCart.forEach(item => {
      const match = mergedCart.find(m => m.id === item.id && (m.shippingMethod || 'system') === (item.shippingMethod || 'system'));
      if (match) {
        match.quantity += item.quantity;
      } else {
        mergedCart.push(item);
      }
    });

    setCart(mergedCart);
  };

  const clearCart = () => {
    setCart([]);
  };

  // ============= ORDER FUNCTIONS =============
  const createOrder = async (orderData) => {
    const orderId = 'order-' + Math.random().toString(36).substr(2, 9);
    
    let finalSellerId = orderData.sellerId;
    if (finalSellerId === 'seller-1-id') finalSellerId = 'user-seller-001';
    if (finalSellerId === 'seller-2-id') finalSellerId = 'user-seller-002';

    try {
      if (supabase) {
        const { error } = await supabase
          .from('orders')
          .insert([{
            id: orderId,
            buyer_id: orderData.buyerId,
            seller_id: finalSellerId,
            product_id: orderData.productId,
            quantity: orderData.quantity,
            price_at_purchase: orderData.priceAtPurchase,
            shipping_cost: orderData.shippingCost,
            total_cost: orderData.totalCost,
            shipping_type: orderData.shippingType,
            street: orderData.street,
            number: orderData.number,
            neighborhood: orderData.neighborhood,
            city: orderData.city,
            state: orderData.state,
            zip_code: orderData.zipCode,
            buyer_name: orderData.buyerName,
            buyer_phone: orderData.buyerPhone,
            buyer_email: orderData.buyerEmail,
            status: 'pending',
          }]);

        if (error) throw error;
      }

      // Limpar item do carrinho
      removeFromCart(orderData.productId);
      
      return orderId;
    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      throw error;
    }
  };

  const getSellerOrders = async (sellerId) => {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('seller_id', sellerId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
      }
      return [];
    } catch (error) {
      console.error('Erro ao buscar pedidos do vendedor:', error);
      return [];
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      if (supabase) {
        const { error } = await supabase
          .from('orders')
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq('id', orderId);

        if (error) throw error;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Erro ao atualizar status do pedido:', error);
      return false;
    }
  };

  const getBuyerOrders = async (buyerId) => {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .eq('buyer_id', buyerId)
          .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
      }
      return [];
    } catch (error) {
      console.error('Erro ao buscar pedidos do comprador:', error);
      return [];
    }
  };

  const submitPaymentReceipt = async (orderId, file) => {
    try {
      if (!supabase) throw new Error('Supabase client not initialized');
      
      const publicUrl = await uploadPaymentReceipt(orderId, file);
      
      const { error } = await supabase
        .from('orders')
        .update({
          payment_receipt_url: publicUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);
        
      if (error) throw error;
      return publicUrl;
    } catch (error) {
      console.error('Erro ao enviar comprovante:', error);
      throw error;
    }
  };

  const getSellerInfo = async (sellerId) => {
    try {
      if (supabase) {
        const { data, error } = await supabase
          .from('users')
          .select('id, name, email, phone, pix_key, profile_image')
          .eq('id', sellerId)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          const resolvedProfileImage = await resolveStorageImageUrl(data.profile_image);
          return {
            id: data.id,
            name: data.name,
            email: data.email,
            phone: data.phone,
            pixKey: data.pix_key,
            profileImage: resolvedProfileImage,
          };
        }
      }
      return null;
    } catch (error) {
      console.error('Erro ao obter informações do vendedor:', error);
      return null;
    }
  };

  // Add Comment/Review
  const addComment = async (productId, newComment) => {
    const targetProduct = products.find(p => p.id === productId);
    if (!targetProduct) return;

    const newComments = [...(targetProduct.comments || []), newComment];
    const totalReviews = (targetProduct.reviews || 0) + 1;
    const newRating = ((targetProduct.rating * (targetProduct.reviews || 0)) + newComment.rating) / totalReviews;

    try {
      if (supabase) {
        // 1. Save comment in database
        const { error: commError } = await supabase.from('comments').insert([{
          id: newComment.id || Math.random().toString(36).substr(2, 9),
          product_id: productId,
          buyer: newComment.buyer,
          rating: newComment.rating,
          text: newComment.text,
        }]);

        if (commError) throw commError;

        // 2. Update product stats in database
        const { error: prodError } = await supabase
          .from('products')
          .update({
            rating: newRating,
            reviews: totalReviews,
          })
          .eq('id', productId);

        if (prodError) throw prodError;
      }
    } catch (err) {
      console.warn('Failed to save comment to Supabase, saving locally:', err);
    }

    const updatedList = products.map(p =>
      p.id === productId
        ? {
            ...p,
            comments: newComments,
            rating: newRating,
            reviews: totalReviews,
          }
        : p
    );
    setProducts(updatedList);
    localStorage.setItem('cached_products', JSON.stringify(updatedList));
  };

  return (
    <ProductContext.Provider value={{
      products,
      addProduct,
      updateProduct,
      deleteProduct,
      getProductById,
      getSellerProducts,
      cart,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      addComment,
      createOrder,
      getSellerOrders,
      updateOrderStatus,
      getBuyerOrders,
      submitPaymentReceipt,
      getSellerInfo,
    }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error('useProducts must be used within ProductProvider');
  }
  return context;
};
