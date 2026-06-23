import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';
import { useMessaging } from '../context/MessagingContext';
import { Star, Truck, ShoppingCart, ChevronLeft, MessageCircle, Send } from 'lucide-react';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getProductById, addToCart, addComment } = useProducts();
  const { getOrCreateConversation } = useMessaging();
  const product = getProductById(id);
  const [quantity, setQuantity] = useState(1);
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState(5);
  const [submittedComment, setSubmittedComment] = useState(false);

  const handleChatWithSeller = async () => {
    if (!user) {
      alert('Faça login para conversar com o vendedor');
      navigate('/login');
      return;
    }

    if (user.id === product.sellerId) {
      alert('Você não pode conversar consigo mesmo');
      return;
    }

    try {
      const conversation = await getOrCreateConversation(user.id, product.sellerId, product.id);
      if (conversation) {
        navigate('/messages');
      }
    } catch (err) {
      console.error('Erro ao criar conversa:', err);
      alert('Erro ao abrir conversa. Tente novamente.');
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center transition-colors duration-250">
        <div className="text-center">
          <p className="text-2xl text-zinc-900 dark:text-white mb-4">Produto não encontrado</p>
          <button
            onClick={() => navigate('/')}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            Voltar para a loja
          </button>
        </div>
      </div>
    );
  }

  const totalPrice = product.price * quantity;
  const totalShipping = product.shipping * quantity;
  const grandTotal = totalPrice + totalShipping;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    navigate('/cart');
  };

  const handleSubmitComment = (e) => {
    e.preventDefault();
    
    if (!user) {
      alert('Você precisa estar logado para avaliar');
      return;
    }

    if (!commentText.trim()) {
      alert('Por favor, escreva um comentário');
      return;
    }

    const newComment = {
      id: Math.random().toString(36).substr(2, 9),
      buyer: user.name || user.email.split('@')[0],
      rating: parseInt(rating),
      text: commentText,
    };

    addComment(product.id, newComment);
    setCommentText('');
    setRating(5);
    setSubmittedComment(true);
    setTimeout(() => setSubmittedComment(false), 3000);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 mb-8 font-semibold transition"
        >
          <ChevronLeft size={20} />
          Voltar para produtos
        </button>

        <div className="grid md:grid-cols-2 gap-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 md:p-10 rounded-2xl shadow-sm">
          {/* Product Image Wrapper */}
          <div className="flex items-center justify-center">
            <div className="w-full h-96 md:h-full bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-xl overflow-hidden shadow-inner">
              <img
                src={product.image || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop'}
                alt={product.name}
                onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop'; }}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div>
            <div className="mb-6">
              <p className="text-emerald-600 dark:text-emerald-400 font-semibold mb-1">{product.seller}</p>
              <h1 className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white mb-4 tracking-tight">{product.name}</h1>
              <p className="text-zinc-650 dark:text-zinc-350 leading-relaxed mb-6">{product.description}</p>
            </div>

            {/* Seller profile section */}
            <div className="bg-emerald-50/50 dark:bg-zinc-950 border border-emerald-100 dark:border-zinc-850 rounded-xl p-4 mb-6 flex items-center gap-4 shadow-sm">
              <img
                src={product.sellerImage || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop'}
                alt={product.sellerName}
                className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500/20"
              />
              <div>
                <p className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">Produtor Responsável</p>
                <p className="text-base font-bold text-zinc-900 dark:text-white">{product.sellerName || 'Nome do Produtor'}</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{product.seller}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-8 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      className={i < Math.floor(product.rating || 5) ? 'fill-yellow-400 text-yellow-400' : 'text-zinc-300 dark:text-zinc-700'}
                    />
                  ))}
                </div>
                <span className="text-base font-bold text-zinc-900 dark:text-white">{(product.rating || 5.0).toFixed(1)}</span>
              </div>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">({product.reviews || 0} avaliações)</span>
            </div>

            {/* Prices Calculator Section */}
            <div className="bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-850 rounded-2xl p-6 mb-8">
              <h2 className="text-md font-bold text-zinc-900 dark:text-white mb-4 uppercase tracking-wider text-xs">Simulador de Valores</h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-zinc-650 dark:text-zinc-400 text-sm">Preço unitário:</span>
                  <span className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    R$ {product.price.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <span className="text-zinc-650 dark:text-zinc-400 text-sm flex items-center gap-1.5">
                    <Truck size={16} className="text-zinc-400" />
                    Frete unitário:
                  </span>
                  <span className="text-sm font-semibold text-zinc-900 dark:text-white">
                    R$ {product.shipping.toFixed(2)}
                  </span>
                </div>

                <div className="mt-6 pt-4 border-t-2 border-emerald-500/10 dark:border-zinc-800">
                  <div className="flex justify-between items-center mb-2 text-sm">
                    <span className="text-zinc-500 dark:text-zinc-400">Subtotal ({quantity}x):</span>
                    <span className="font-medium text-zinc-900 dark:text-white">
                      R$ {totalPrice.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-4 text-sm">
                    <span className="text-zinc-500 dark:text-zinc-400">Frete total:</span>
                    <span className="font-medium text-zinc-900 dark:text-white">
                      R$ {totalShipping.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 -m-2 p-3 rounded-xl shadow-sm">
                    <span className="text-base font-bold text-zinc-900 dark:text-white">Total Geral:</span>
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                      R$ {grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Specifications */}
            <div className="bg-zinc-50 dark:bg-zinc-900 rounded-xl p-5 mb-8 border border-zinc-200 dark:border-zinc-800">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-2 uppercase tracking-wide">Especificações Técnicas</h3>
              <p className="text-sm text-zinc-650 dark:text-zinc-300 leading-relaxed">{product.details}</p>
            </div>

            {/* Quantity Selector & Buy button */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-350">Quantidade:</label>
                <div className="flex items-center border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-bold transition"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-14 text-center py-2 border-l border-r border-zinc-200 dark:border-zinc-800 focus:outline-none dark:bg-zinc-900 dark:text-white font-semibold text-sm"
                  />
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-4 py-2 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 font-bold transition"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                <ShoppingCart size={22} />
                Adicionar ao Carrinho
              </button>

              <button
                onClick={handleChatWithSeller}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                <MessageCircle size={22} />
                Chat com Vendedor
              </button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16 pt-12 border-t border-zinc-200 dark:border-zinc-800">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-8 flex items-center gap-2">
            <MessageCircle size={28} className="text-emerald-500" />
            Comentários e Avaliações
          </h2>

          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 mb-8 shadow-sm">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Deixe sua avaliação</h3>

            {submittedComment && (
              <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 px-4 py-3 rounded-lg mb-4">
                ✓ Avaliação enviada com sucesso!
              </div>
            )}

            <form onSubmit={handleSubmitComment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                  Classificação
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition transform hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={
                          star <= rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-zinc-300 dark:text-zinc-700'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-2 uppercase tracking-wide">
                  Seu comentário
                </label>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Compartilhe sua experiência com este produto..."
                  className="w-full px-4 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white resize-none text-sm"
                  rows="3"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-sm"
              >
                <Send size={18} />
                Enviar Avaliação
              </button>
            </form>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">
              Opinião dos compradores ({product.comments?.length || 0})
            </h3>

            {product.comments && product.comments.length > 0 ? (
              product.comments.map(comment => (
                <div key={comment.id} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-bold text-zinc-900 dark:text-white">{comment.buyer}</p>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < comment.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-zinc-200 dark:text-zinc-800'
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs bg-zinc-100 dark:bg-zinc-850 px-2 py-0.5 rounded-md font-bold text-zinc-500 dark:text-zinc-400">
                      {comment.rating}.0 Estrelas
                    </span>
                  </div>
                  <p className="text-sm text-zinc-750 dark:text-zinc-350">{comment.text}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-10 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-2xl">
                <p className="text-zinc-500 dark:text-zinc-400">Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
