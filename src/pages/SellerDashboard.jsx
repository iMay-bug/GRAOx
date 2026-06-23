import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { useMessaging } from '../context/MessagingContext';
import { Edit2, Trash2, Plus, X, Upload, ShoppingBag, CheckCircle2, Clock, MessageCircle } from 'lucide-react';
import { EditProfileModal } from '../components/EditProfileModal';
import { AutoMessagesManager } from '../components/AutoMessagesManager';
import { uploadProductImage, resolveStorageImageUrl } from '../lib/supabase';

export const SellerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const { getSellerProducts, addProduct, updateProduct, deleteProduct, getSellerOrders, updateOrderStatus, getProductById } = useProducts();
  const { loadConversations } = useMessaging();
  const [showModal, setShowModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('products'); // 'products', 'orders' ou 'messages'
  const [selectedReceiptUrl, setSelectedReceiptUrl] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    shipping: '',
    description: '',
    details: '',
    image: null,
  });
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [imagePreviewObjectUrl, setImagePreviewObjectUrl] = useState(null);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [profileImage, setProfileImage] = useState(
    user?.profileImage || 
    (user?.userType === 'seller' 
      ? `https://images.unsplash.com/photo-${['1507003211169-0a1dd7228f2d', '1494790108377-be9c29b29330', '1500648767791-00dcc994a43e'][Math.floor(Math.random() * 3)]}?w=200&h=200&fit=crop`
      : null)
  );

  useEffect(() => {
    if (user?.id) {
      loadSellerOrders();
    }
  }, [user?.id]);

  const loadSellerOrders = async () => {
    const sellerOrders = await getSellerOrders(user?.id);
    setOrders(sellerOrders);
  };

  const handleStatusChange = async (orderId, newStatus) => {
    const updated = await updateOrderStatus(orderId, newStatus);
    if (updated) {
      await loadSellerOrders();
    }
  };

  const sellerProducts = getSellerProducts(user?.id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione uma imagem válida');
      return;
    }

    // Validar tamanho (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 5MB');
      return;
    }

    const localUrl = URL.createObjectURL(file);
    if (imagePreviewObjectUrl) {
      URL.revokeObjectURL(imagePreviewObjectUrl);
    }
    setImagePreviewUrl(localUrl);
    setImagePreviewObjectUrl(localUrl);
    setImageLoadError(false);

    setUploading(true);
    try {
      const tempId = Math.random().toString(36).substr(2, 9);
      const imageUrl = await uploadProductImage(tempId, file);
      setFormData(prev => ({ ...prev, image: imageUrl }));
    } catch (err) {
      alert('Erro ao fazer upload da imagem');
      console.error('Upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.shipping) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    const productPayload = {
      ...formData,
      price: parseFloat(formData.price),
      shipping: parseFloat(formData.shipping),
      image: formData.image || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop',
      sellerId: user?.id,
      sellerName: user?.name || user?.email,
      sellerEmail: user?.email,
      sellerImage: user?.profileImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    };

    if (editingId) {
      updateProduct(editingId, {
        ...productPayload,
        price: parseFloat(formData.price),
        shipping: parseFloat(formData.shipping),
      });
      setEditingId(null);
    } else {
      await addProduct(productPayload);
    }

    setFormData({
      name: '',
      price: '',
      shipping: '',
      description: '',
      details: '',
      image: null,
    });
    setImagePreviewUrl(null);
    setImagePreviewObjectUrl((oldUrl) => {
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      return null;
    });
    setImageLoadError(false);
    setShowModal(false);
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      price: product.price.toString(),
      shipping: product.shipping.toString(),
      description: product.description,
      details: product.details,
      image: product.image || null,
    });
    setImageLoadError(false);
    setImagePreviewUrl(product.image || null);
    setImagePreviewObjectUrl(null);
    setEditingId(product.id);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja deletar este produto?')) {
      deleteProduct(id);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setFormData({
      name: '',
      price: '',
      shipping: '',
      description: '',
      details: '',
      image: null,
    });
    setImagePreviewUrl(null);
    setImagePreviewObjectUrl((oldUrl) => {
      if (oldUrl) URL.revokeObjectURL(oldUrl);
      return null;
    });
    setImageLoadError(false);
  };

  useEffect(() => {
    let isMounted = true;

    if (!formData.image) {
      return () => {
        isMounted = false;
      };
    }

    const resolvePreview = async () => {
      try {
        const resolved = await resolveStorageImageUrl(formData.image);
        if (isMounted) {
          setImagePreviewUrl(resolved);
          setImageLoadError(false);
        }
      } catch (err) {
        if (isMounted) {
          setImagePreviewUrl(imagePreviewObjectUrl || formData.image);
          setImageLoadError(true);
        }
      }
    };

    resolvePreview();

    return () => {
      isMounted = false;
    };
  }, [formData.image]);

  useEffect(() => {
    return () => {
      if (imagePreviewObjectUrl) {
        URL.revokeObjectURL(imagePreviewObjectUrl);
      }
    };
  }, [imagePreviewObjectUrl]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-zinc-900 dark:text-white mb-2 tracking-tight">Minha Loja</h1>
            <p className="text-zinc-500 dark:text-zinc-400">Gerenciar seus produtos e vendas</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-3 font-bold text-sm transition border-b-2 ${
              activeTab === 'products'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            Produtos ({getSellerProducts(user?.id).length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-3 font-bold text-sm transition border-b-2 flex items-center gap-2 ${
              activeTab === 'orders'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <ShoppingBag size={18} /> Pedidos ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-3 font-bold text-sm transition border-b-2 flex items-center gap-2 ${
              activeTab === 'messages'
                ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <MessageCircle size={18} /> Mensagens Automáticas
          </button>
        </div>
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-extrabold text-zinc-900 dark:text-white mb-2 tracking-tight">Minha Loja</h1>
            <p className="text-zinc-500 dark:text-zinc-400">Gerenciar seus produtos e vendas</p>
          </div>
          <button
            onClick={() => {
              setEditingId(null);
              setFormData({
                name: '',
                price: '',
                shipping: '',
                description: '',
                details: '',
              });
              setShowModal(true);
            }}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition"
          >
            <Plus size={20} />
            Novo Produto
          </button>
        </div>

        {/* Seller Profile Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center gap-6 flex-1 w-full text-center sm:text-left">
            <img
              src={profileImage}
              alt={user?.email}
              className="w-20 h-20 rounded-full object-cover border-4 border-zinc-100 dark:border-zinc-950 shadow-md"
            />
            <div className="flex-1">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Meu Perfil Vendedor</p>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mt-0.5">{user?.name || user?.email}</h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Vendedor Premium</p>
            </div>
            <div className="sm:text-right w-full sm:w-auto bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-100 dark:border-zinc-850 sm:bg-transparent sm:border-0 sm:p-0">
              <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">ID do Vendedor</p>
              <p className="text-sm font-mono text-zinc-700 dark:text-zinc-300 mt-1">{user?.id?.substr(0, 12)}</p>
            </div>
          </div>
          <button
            onClick={() => setShowEditProfile(true)}
            className="p-3 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl transition flex items-center gap-2 font-semibold text-sm w-full sm:w-auto justify-center"
            title="Editar Perfil"
          >
            <Edit2 size={16} />
            Editar Perfil
          </button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-zinc-100/50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-semibold mb-1">Total de Produtos</p>
            <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{sellerProducts.length}</p>
          </div>
          <div className="bg-zinc-100/50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-semibold mb-1">Vendas Totais</p>
            <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">0</p>
          </div>
          <div className="bg-zinc-100/50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-semibold mb-1">Avaliação Média</p>
            <p className="text-3xl font-black text-yellow-500 dark:text-yellow-400">4.5 ⭐</p>
          </div>
        </div>

        {/* Products List or Orders Section */}
        {activeTab === 'products' ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Meus Produtos Cadastrados</h2>
            <button
              onClick={() => {
                setEditingId(null);
                setFormData({
                  name: '',
                  price: '',
                  shipping: '',
                  description: '',
                  details: '',
                });
                setShowModal(true);
              }}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:shadow-lg transition text-sm"
            >
              <Plus size={16} />
              Novo Produto
            </button>
          </div>

          {sellerProducts.length > 0 ? (
            <>
              {/* Desktop View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-900/20">
                      <th className="py-4 px-6">Produto</th>
                      <th className="py-4 px-6">Preço</th>
                      <th className="py-4 px-6">Frete unitário</th>
                      <th className="py-4 px-6 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {sellerProducts.map(product => (
                      <tr key={product.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors">
                        <td className="py-4 px-6">
                          <div>
                            <p className="font-bold text-zinc-900 dark:text-white">{product.name}</p>
                            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 line-clamp-1 max-w-sm">{product.description}</p>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <p className="font-extrabold text-emerald-600 dark:text-emerald-400">
                            R$ {product.price.toFixed(2)}
                          </p>
                        </td>
                        <td className="py-4 px-6 text-zinc-650 dark:text-zinc-300 font-medium">
                          R$ {product.shipping.toFixed(2)}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEdit(product)}
                              className="p-2 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition"
                              title="Editar produto"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition"
                              title="Deletar produto"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile View */}
              <div className="block md:hidden px-4 divide-y divide-zinc-200 dark:divide-zinc-800">
                {sellerProducts.map(product => (
                  <div key={product.id} className="py-5 flex flex-col gap-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white text-base">
                          {product.name}
                        </h3>
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 line-clamp-2">
                          {product.description || 'Sem descrição.'}
                        </p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-2 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition"
                          title="Editar"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition"
                          title="Deletar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 p-3.5 rounded-2xl border border-zinc-150 dark:border-zinc-850">
                      <div>
                        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Preço</span>
                        <p className="font-extrabold text-emerald-650 dark:text-emerald-400 text-sm mt-0.5">
                          R$ {product.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Frete Unitário</span>
                        <p className="font-semibold text-zinc-700 dark:text-zinc-300 text-sm mt-0.5">
                          R$ {product.shipping.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20 px-6">
              <p className="text-zinc-500 dark:text-zinc-400 mb-6 font-medium">Nenhum produto cadastrado por você ainda.</p>
              <button
                onClick={() => setShowModal(true)}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition"
              >
                Cadastre seu primeiro produto
              </button>
            </div>
          )}
        </div>
        ) : activeTab === 'messages' ? (
        <AutoMessagesManager />
        ) : (
        /* Orders Section */
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <ShoppingBag size={20} /> Pedidos Recebidos
            </h2>
          </div>

          {orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-900/20">
                    <th className="py-4 px-6">Comprador</th>
                    <th className="py-4 px-6">Produto</th>
                    <th className="py-4 px-6">Qtd</th>
                    <th className="py-4 px-6">Total</th>
                    <th className="py-4 px-6">Frete</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-850/50 transition">
                      <td className="py-4 px-6">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-white">{order.buyer_name}</div>
                        <div className="text-xs text-zinc-500 dark:text-zinc-400">{order.buyer_phone}</div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2.5 max-w-xs">
                          {getProductById(order.product_id)?.image && (
                            <img 
                              src={getProductById(order.product_id).image} 
                              alt="" 
                              className="w-9 h-9 rounded-lg object-cover bg-zinc-150 border border-zinc-200 dark:border-zinc-800 shrink-0 shadow-sm" 
                            />
                          )}
                          <div className="font-semibold text-sm text-zinc-900 dark:text-white truncate">
                            {getProductById(order.product_id)?.name || order.product_id}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm font-bold text-zinc-900 dark:text-white">
                        {order.quantity}x
                      </td>
                      <td className="py-4 px-6 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        R$ {order.total_cost?.toFixed(2) || (order.price_at_purchase * order.quantity).toFixed(2)}
                      </td>
                      <td className="py-4 px-6 text-sm font-semibold text-zinc-900 dark:text-white">
                        {order.shipping_type === 'seller' && 'combinar Vendedor'}
                        {order.shipping_type === 'company' && 'Transportadora'}
                        {order.shipping_type === 'site' && 'Retirar no Local'}
                        {' '}R$ {order.shipping_cost?.toFixed(2)}
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition ${
                            order.status === 'pending' ? 'bg-yellow-100 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700' :
                            order.status === 'processing' ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700' :
                            order.status === 'shipped' ? 'bg-purple-105 dark:bg-purple-950 text-purple-800 dark:text-purple-200 border-purple-300 dark:border-purple-700' :
                            order.status === 'delivered' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700' :
                            'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-200 border-red-300 dark:border-red-700'
                          }`}
                        >
                          <option value="pending">⏳ Pendente</option>
                          <option value="processing">Processando</option>
                          <option value="shipped">Enviado</option>
                          <option value="delivered">✅ Entregue</option>
                          <option value="cancelled">Cancelado</option>
                        </select>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col gap-1.5 items-start">
                          <button
                            onClick={() => alert(`Detalhes do pedido:\n\nComprador: ${order.buyer_name}\nTelefone: ${order.buyer_phone}\nEmail: ${order.buyer_email}\n\nEndereço: ${order.street}, ${order.number}\n${order.neighborhood}, ${order.city} - ${order.state}\nCEP: ${order.zip_code}`)}
                            className="text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 font-bold text-xs bg-zinc-55 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 py-1 px-2.5 rounded-lg transition"
                          >
                            📍 Detalhes
                          </button>
                          {order.payment_receipt_url ? (
                            <button
                              onClick={() => setSelectedReceiptUrl(order.payment_receipt_url)}
                              className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-bold text-xs bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 py-1 px-2.5 rounded-lg transition"
                            >
                              📄 Comprovante
                            </button>
                          ) : (
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium italic pl-1">
                              Sem recibo
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-20 px-6">
              <ShoppingBag size={48} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-4" />
              <p className="text-zinc-500 dark:text-zinc-400 font-medium">Nenhum pedido recebido ainda.</p>
              <p className="text-zinc-400 dark:text-zinc-500 text-sm mt-2">Quando você receber pedidos, eles aparecerão aqui.</p>
            </div>
          )}
        </div>
        )}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-zinc-900 flex justify-between items-center p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                {editingId ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <button onClick={closeModal} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                  Nome do Produto *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ex: Sementes de Milho Premium"
                  className="w-full px-4 py-2.5 border border-zinc-250 dark:border-zinc-750 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2.5 border border-zinc-250 dark:border-zinc-750 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                    Frete (R$) *
                  </label>
                  <input
                    type="number"
                    name="shipping"
                    value={formData.shipping}
                    onChange={handleChange}
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2.5 border border-zinc-250 dark:border-zinc-750 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                  Imagem do Produto
                </label>
                <div className="flex gap-3">
                  {imagePreviewUrl || imagePreviewObjectUrl ? (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-emerald-500">
                      <img 
                        src={imagePreviewUrl || imagePreviewObjectUrl} 
                        alt="Preview" 
                        onError={() => setImageLoadError(true)}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, image: null }));
                          setImagePreviewUrl(null);
                          setImageLoadError(false);
                          if (imagePreviewObjectUrl) {
                            URL.revokeObjectURL(imagePreviewObjectUrl);
                            setImagePreviewObjectUrl(null);
                          }
                        }}
                        className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition"
                      >
                        <X size={20} className="text-white" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-zinc-100 dark:bg-zinc-850 border-2 border-dashed border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
                      <Upload size={20} className="text-zinc-400" />
                    </div>
                  )}
                  <label className="flex-1 flex items-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageSelect}
                      disabled={uploading}
                      className="hidden"
                    />
                    <span className="inline-block w-full px-4 py-2.5 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl text-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-850 transition text-xs font-semibold text-zinc-600 dark:text-zinc-400 disabled:opacity-50">
                      {uploading ? 'Enviando...' : 'Clique para escolher'}
                    </span>
                  </label>
                </div>
                <p className="text-[11px] text-zinc-400 mt-2">JPG, PNG ou GIF. Máximo 5MB.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                  Descrição
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Breve descrição comercial do produto..."
                  rows="3"
                  className="w-full px-4 py-2.5 border border-zinc-250 dark:border-zinc-750 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white resize-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                  Detalhes Técnicos
                </label>
                <textarea
                  name="details"
                  value={formData.details}
                  onChange={handleChange}
                  placeholder="Embalagem, rendimento por hectare, ciclo de colheita, etc."
                  rows="3"
                  className="w-full px-4 py-2.5 border border-zinc-250 dark:border-zinc-750 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white resize-none text-sm"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 border border-zinc-250 dark:border-zinc-750 rounded-xl text-zinc-800 dark:text-white hover:bg-zinc-50 dark:hover:bg-zinc-850 font-bold transition text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition text-sm shadow-sm"
                >
                  {editingId ? 'Atualizar' : 'Criar'} Produto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <EditProfileModal
        isOpen={showEditProfile}
        onClose={() => setShowEditProfile(false)}
        onSave={updateProfile}
      />

      {/* Receipt Modal */}
      {selectedReceiptUrl && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden p-6 relative">
            <button 
              onClick={() => setSelectedReceiptUrl(null)} 
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-zinc-150 dark:hover:bg-zinc-850 text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Comprovante de Pagamento</h3>
            <div className="w-full max-h-[60vh] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex justify-center items-center">
              <img 
                src={selectedReceiptUrl} 
                alt="Comprovante" 
                className="max-w-full h-auto object-contain"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  alert('Não foi possível carregar a imagem do comprovante.');
                  setSelectedReceiptUrl(null);
                }}
              />
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <a 
                href={selectedReceiptUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="px-4 py-2 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-850 dark:text-zinc-200 text-sm font-semibold rounded-lg transition"
              >
                Abrir em nova aba
              </a>
              <button 
                onClick={() => setSelectedReceiptUrl(null)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
