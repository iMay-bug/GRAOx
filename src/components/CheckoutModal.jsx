import React, { useState } from 'react';
import { X, Truck, MapPin, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';

export const CheckoutModal = ({ isOpen, onClose, onConfirm }) => {
  const { user } = useAuth();
  const { cart } = useProducts();
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: '',
    number: '',
    neighborhood: '',
    city: '',
    state: '',
    zipCode: '',
    shippingType: 'seller', // 'seller', 'company', 'site'
  });

  const [loading, setLoading] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calcular frete baseado no tipo selecionado
  let shippingTotal = 0;
  if (formData.shippingType === 'seller') {
    shippingTotal = cart.reduce((sum, item) => sum + (item.shipping * item.quantity), 0);
  } else if (formData.shippingType === 'company') {
    // 5% do subtotal para transportadora
    shippingTotal = subtotal * 0.05;
  } else if (formData.shippingType === 'site') {
    // Grátis
    shippingTotal = 0;
  }
  
  const total = subtotal + shippingTotal;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar campos
    if (!formData.street || !formData.number || !formData.neighborhood || 
        !formData.city || !formData.state || !formData.zipCode) {
      alert('Por favor, preencha todos os campos de endereço');
      return;
    }

    if (!formData.name || !formData.phone) {
      alert('Por favor, preencha nome e telefone');
      return;
    }

    setLoading(true);
    
    const addressData = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: {
        street: formData.street,
        number: formData.number,
        neighborhood: formData.neighborhood,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode,
      },
      shippingType: formData.shippingType,
      total: total,
    };

    try {
      await onConfirm(addressData);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao processar pedido:', error);
      alert('Erro ao processar pedido. Tente novamente.');
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Finalizar Compra</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition"
          >
            <X size={24} className="text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Resumo do Pedido */}
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 space-y-2">
            <h3 className="font-bold text-emerald-900 dark:text-emerald-300 mb-3 flex items-center gap-2"><span className="inline-block w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center">✓</span> Resumo da Compra</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-emerald-800 dark:text-emerald-200">Produtos:</span>
                <span className="font-bold text-emerald-900 dark:text-emerald-100">R$ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-800 dark:text-emerald-200">Frete:</span>
                <span className="font-bold text-emerald-900 dark:text-emerald-100">R$ {shippingTotal.toFixed(2)}</span>
              </div>
              <div className="border-t border-emerald-200 dark:border-emerald-800 pt-1 mt-2 flex justify-between font-bold text-base">
                <span className="text-emerald-900 dark:text-emerald-100">Total:</span>
                <span className="text-emerald-600 dark:text-emerald-400">R$ {total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Dados Pessoais */}
          <div>
            <h3 className="font-bold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
              <span className="text-lg">👤</span> Dados Pessoais
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Nome *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Seu nome completo"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1">
                  <Phone size={14} /> Telefone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="(11) 99999-9999"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-1">
                  <Mail size={14} /> E-mail
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="seu@email.com"
                  readOnly
                />
              </div>
            </div>
          </div>

          {/* Endereço de Entrega */}
          <div>
            <h3 className="font-bold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
              <MapPin size={18} /> Endereço de Entrega *
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Rua *</label>
                <input
                  type="text"
                  name="street"
                  value={formData.street}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nome da rua"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Número *</label>
                <input
                  type="text"
                  name="number"
                  value={formData.number}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="123"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Bairro *</label>
                <input
                  type="text"
                  name="neighborhood"
                  value={formData.neighborhood}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Nome do bairro"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">CEP *</label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="12345-678"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Cidade *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="São Paulo"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">Estado *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="SP"
                  maxLength="2"
                  required
                />
              </div>
            </div>
          </div>

          {/* Opções de Frete */}
          <div>
            <h3 className="font-bold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
              <Truck size={18} /> Opção de Frete *
            </h3>
            <div className="space-y-3">
              {[
                {
                  id: 'seller',
                  label: 'Frete pelo Vendedor',
                  desc: 'O vendedor realiza a entrega',
                  cost: cart.reduce((sum, item) => sum + (item.shipping * item.quantity), 0),
                },
                {
                  id: 'company',
                  label: 'Frete pela Transportadora',
                  desc: '5% do valor da compra',
                  cost: subtotal * 0.05,
                },
                {
                  id: 'site',
                  label: 'Frete Grátis do Site',
                  desc: 'Oferta especial - Entrega via site',
                  cost: 0,
                },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`flex items-start p-4 border-2 rounded-xl cursor-pointer transition ${
                    formData.shippingType === option.id
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20'
                      : 'border-zinc-200 dark:border-zinc-700 hover:border-zinc-300 dark:hover:border-zinc-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="shippingType"
                    value={option.id}
                    checked={formData.shippingType === option.id}
                    onChange={handleChange}
                    className="mt-1 mr-3"
                  />
                  <div className="flex-1">
                    <div className="font-semibold text-zinc-900 dark:text-white">{option.label}</div>
                    <div className="text-sm text-zinc-600 dark:text-zinc-400">{option.desc}</div>
                  </div>
                  <div className="text-right font-bold text-emerald-600 dark:text-emerald-400">
                    {option.cost === 0 ? 'GRÁTIS' : `R$ ${option.cost.toFixed(2)}`}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Ações */}
          <div className="flex gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white font-bold rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition"
            >
              {loading ? 'Processando...' : `Confirmar Pedido - R$ ${total.toFixed(2)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
