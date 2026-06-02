import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { Edit2, Trash2, Plus, X } from 'lucide-react';
import { EditProfileModal } from '../components/EditProfileModal';

export const SellerDashboard = () => {
  const { user, updateProfile } = useAuth();
  const { getSellerProducts, addProduct, updateProduct, deleteProduct } = useProducts();
  const [showModal, setShowModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    shipping: '',
    description: '',
    details: '',
  });
  const [profileImage, setProfileImage] = useState(
    user?.profileImage || 
    (user?.userType === 'seller' 
      ? `https://images.unsplash.com/photo-${['1507003211169-0a1dd7228f2d', '1494790108377-be9c29b29330', '1500648767791-00dcc994a43e'][Math.floor(Math.random() * 3)]}?w=200&h=200&fit=crop`
      : null)
  );

  useEffect(() => {
    if (user?.profileImage) {
      setProfileImage(user.profileImage);
    }
  }, [user?.profileImage]);

  const sellerProducts = getSellerProducts(user?.id);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.shipping) {
      alert('Por favor, preencha todos os campos obrigatórios');
      return;
    }

    if (editingId) {
      updateProduct(editingId, {
        ...formData,
        price: parseFloat(formData.price),
        shipping: parseFloat(formData.shipping),
      });
      setEditingId(null);
    } else {
      addProduct({
        ...formData,
        price: parseFloat(formData.price),
        shipping: parseFloat(formData.shipping),
        sellerId: user?.id,
        seller: user?.email,
        image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop',
        rating: 4.5,
        reviews: 0,
      });
    }

    setFormData({
      name: '',
      price: '',
      shipping: '',
      description: '',
      details: '',
    });
    setShowModal(false);
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      price: product.price.toString(),
      shipping: product.shipping.toString(),
      description: product.description,
      details: product.details,
    });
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
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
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

        {/* Products List */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Meus Produtos Cadastrados</h2>
          </div>

          {sellerProducts.length > 0 ? (
            <div className="overflow-x-auto">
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
      </div>

      {/* Modal Adicionar/Editar Produto */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-zinc-900 flex justify-between items-center p-6 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
                {editingId ? '✏️ Editar Produto' : '➕ Novo Produto'}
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
    </div>
  );
};
