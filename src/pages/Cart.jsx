import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';
import { Trash2, ShoppingBag, Truck } from 'lucide-react';
import { CheckoutModal } from '../components/CheckoutModal';

export const Cart = () => {
  const { cart, removeFromCart, updateCartQuantity, createOrder } = useProducts();
  const { user } = useAuth();
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shippingTotal = cart.reduce((sum, item) => sum + (item.shipping * item.quantity), 0);
  const total = subtotal + shippingTotal;

  const handleCheckoutConfirm = async (addressData) => {
    if (!user) {
      alert('Você precisa estar logado para fazer uma compra');
      return;
    }

    try {
      // Criar um pedido para cada produto no carrinho
      for (const item of cart) {
        const orderData = {
          buyerId: user.id,
          sellerId: item.seller_id || item.sellerId,
          productId: item.id,
          quantity: item.quantity,
          priceAtPurchase: item.price,
          shippingCost: addressData.shippingType === 'seller' 
            ? item.shipping 
            : addressData.shippingType === 'company'
            ? item.price * 0.05
            : 0,
          totalCost: (item.price * item.quantity) + 
            (addressData.shippingType === 'seller' 
              ? item.shipping * item.quantity 
              : addressData.shippingType === 'company'
              ? item.price * item.quantity * 0.05
              : 0),
          
          // Dados de entrega
          street: addressData.address.street,
          number: addressData.address.number,
          neighborhood: addressData.address.neighborhood,
          city: addressData.address.city,
          state: addressData.address.state,
          zipCode: addressData.address.zipCode,
          
          // Dados pessoais
          buyerName: addressData.name,
          buyerPhone: addressData.phone,
          buyerEmail: addressData.email,
          
          shippingType: addressData.shippingType,
        };

        await createOrder(orderData);
      }

      // Limpar carrinho (será feito em uma próxima iteração)
      setIsCheckoutOpen(false);
      alert('✅ Pedido realizado com sucesso! Os vendedores serão notificados.');
    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      alert('Erro ao processar pedido: ' + error.message);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-250">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <ShoppingBag size={64} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-6" />
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-white mb-4 tracking-tight">Seu Carrinho está Vazio</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8">Adicione produtos de qualidade da nossa loja para começar a comprar.</p>
          <Link
            to="/"
            className="inline-block bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3.5 rounded-xl font-bold shadow-md hover:shadow-lg transition"
          >
            Continuar Comprando
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-black text-zinc-900 dark:text-white mb-8 tracking-tight">Seu Carrinho</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Products List */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <div
                key={item.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 sm:p-6 rounded-2xl flex flex-col sm:flex-row gap-4 sm:gap-6 shadow-sm"
              >
                {/* Product Image */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-zinc-100 dark:bg-zinc-950 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-150 dark:border-zinc-850 self-center sm:self-start">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop'}
                    alt={item.name}
                    onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop'; }}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Product Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="text-lg font-bold text-zinc-900 dark:text-white line-clamp-1">
                        {item.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition"
                        title="Remover item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold mb-3">{item.seller}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 mt-2">
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wide">Preço</p>
                        <p className="text-base font-bold text-emerald-600 dark:text-emerald-400">
                          R$ {item.price.toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wide flex items-center gap-0.5">
                          <Truck size={10} /> Frete
                        </p>
                        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                          R$ {item.shipping.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="flex items-center border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-xl overflow-hidden">
                        <button
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="px-3 py-1.5 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 font-bold transition"
                        >
                          −
                        </button>
                        <span className="px-3 py-1.5 text-zinc-900 dark:text-white font-bold text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1.5 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 font-bold transition"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right min-w-[90px]">
                        <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wide">Subtotal</p>
                        <p className="text-base font-extrabold text-zinc-900 dark:text-white">
                          R$ {((item.price + item.shipping) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Resumo da Compra</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-zinc-150 dark:border-zinc-800">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-650 dark:text-zinc-400 text-sm">Produtos Subtotal:</span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    R$ {subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-zinc-650 dark:text-zinc-400 text-sm flex items-center gap-1.5">
                    <Truck size={16} className="text-zinc-400" />
                    Frete Total:
                  </span>
                  <span className="font-bold text-zinc-900 dark:text-white">
                    R$ {shippingTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-8 pb-8 border-b border-zinc-200 dark:border-zinc-850">
                <span className="text-base font-bold text-zinc-900 dark:text-white">Valor Total:</span>
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  R$ {total.toFixed(2)}
                </span>
              </div>

              <button 
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl shadow-md hover:shadow-lg transition mb-3"
              >
                Finalizar Compra
              </button>

              <Link
                to="/"
                className="block w-full text-center bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-800 dark:text-white font-bold py-3.5 rounded-xl transition"
              >
                Continuar Comprando
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onConfirm={handleCheckoutConfirm}
      />
    </div>
  );
};
