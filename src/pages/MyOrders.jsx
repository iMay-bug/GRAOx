import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { useMessaging } from '../context/MessagingContext';
import { 
  ArrowLeft, Calendar, DollarSign, Upload, Clock, 
  Truck, CheckCircle2, XCircle, MessageSquare, Copy, Check, FileText 
} from 'lucide-react';

export const MyOrders = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getBuyerOrders, getProductById, getSellerInfo, submitPaymentReceipt } = useProducts();
  const { getOrCreateConversation } = useMessaging();
  
  const [orders, setOrders] = useState([]);
  const [sellers, setSellers] = useState({});
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);
  const [uploadingOrderId, setUploadingOrderId] = useState(null);

  useEffect(() => {
    const loadOrdersData = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const buyerOrders = await getBuyerOrders(user.id);
        setOrders(buyerOrders);
        
        // Fetch seller details for all orders
        const sellerIds = [...new Set(buyerOrders.map(o => o.seller_id))];
        const infoMap = {};
        for (const sId of sellerIds) {
          const sInfo = await getSellerInfo(sId);
          if (sInfo) {
            infoMap[sId] = sInfo;
          }
        }
        setSellers(infoMap);
      } catch (err) {
        console.error('Erro ao carregar dados dos pedidos:', err);
      } finally {
        setLoading(false);
      }
    };
    loadOrdersData();
  }, [user]);

  const handleCopyPix = (pixKey, orderId) => {
    if (!pixKey) return;
    navigator.clipboard.writeText(pixKey);
    setCopiedKey(orderId);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleChat = async (sellerId, productId) => {
    try {
      const conv = await getOrCreateConversation(user.id, sellerId, productId);
      if (conv) {
        navigate('/messages');
      }
    } catch (err) {
      console.error('Erro ao abrir chat com vendedor:', err);
      alert('Erro ao abrir o chat. Tente novamente.');
    }
  };

  const handleFileUpload = async (orderId, e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingOrderId(orderId);
      const publicUrl = await submitPaymentReceipt(orderId, file);
      
      // Update local state
      setOrders(prev => prev.map(o => {
        if (o.id === orderId) {
          return { ...o, payment_receipt_url: publicUrl };
        }
        return o;
      }));
      
      alert('Comprovante enviado com sucesso!');
    } catch (err) {
      console.error('Erro ao enviar arquivo:', err);
      alert('Erro ao enviar o comprovante. Tente novamente.');
    } finally {
      setUploadingOrderId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
            <Clock className="w-3.5 h-3.5" />
            Aguardando Pagamento
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            Pagamento em Análise
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50">
            <Truck className="w-3.5 h-3.5" />
            Enviado
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Entregue
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50">
            <XCircle className="w-3.5 h-3.5" />
            Cancelado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-50 text-zinc-700 dark:bg-zinc-950/30 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800">
            {status}
          </span>
        );
    }
  };

  const getShippingLabel = (type) => {
    switch (type) {
      case 'seller':
        return 'Frete combinado com o Vendedor';
      case 'company':
        return 'Frete via Transportadora (R$ 15,00)';
      case 'buyer':
        return 'Retirar pessoalmente no local';
      default:
        return 'Frete padrão';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-zinc-600 dark:text-zinc-400 font-medium text-sm">Carregando seus pedidos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 py-8 px-4 md:px-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="p-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-150 dark:hover:bg-zinc-850 rounded-lg text-zinc-600 dark:text-zinc-400 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900 dark:text-white">Meus Pedidos</h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Gerencie e envie comprovantes para suas compras</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center shadow-sm">
            <FileText className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
            <h2 className="text-lg font-bold text-zinc-850 dark:text-white">Nenhum pedido encontrado</h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1 mb-6">
              Você ainda não realizou compras. Acesse a página inicial para explorar produtos disponíveis!
            </p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-semibold text-sm transition"
            >
              Ir para Loja
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => {
              const product = getProductById(order.product_id);
              const seller = sellers[order.seller_id];
              const date = new Date(order.created_at).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div 
                  key={order.id}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden flex flex-col md:grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-200 dark:divide-zinc-800"
                >
                  
                  {/* Col 1: Product & Cost Info */}
                  <div className="p-6 md:col-span-2 space-y-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">ID: #{order.id}</span>
                        <div className="flex gap-2 items-center text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{date}</span>
                        </div>
                      </div>
                      <div>
                        {getStatusBadge(order.status)}
                      </div>
                    </div>

                    <div className="flex gap-4 items-center">
                      <img 
                        src={product?.image || 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=100&h=100&fit=crop'} 
                        alt={product?.name || 'Produto'}
                        className="w-16 h-16 md:w-20 md:h-20 object-cover rounded-xl bg-zinc-100 border border-zinc-200 dark:border-zinc-800"
                      />
                      <div>
                        <h3 className="text-base font-bold text-zinc-950 dark:text-white line-clamp-1">
                          {product?.name || 'Produto Removido'}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          Quantidade: <span className="font-semibold text-zinc-700 dark:text-zinc-300">{order.quantity}</span>
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {getShippingLabel(order.shipping_type)}
                        </p>
                      </div>
                    </div>

                    {/* Pricing details */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-850 flex justify-between items-center text-sm">
                      <div className="space-y-0.5">
                        <span className="text-xs text-zinc-400 dark:text-zinc-500">Valor Total do Pedido</span>
                        <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                          <DollarSign className="w-4 h-4" />
                          <span>{parseFloat(order.total_cost).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                      <div className="text-right text-xs text-zinc-400 dark:text-zinc-500">
                        <span>Produto: R$ {parseFloat(order.price_at_purchase * order.quantity).toFixed(2)}</span>
                        <br />
                        <span>Frete: R$ {parseFloat(order.shipping_cost).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Col 2: PIX & Upload Info */}
                  <div className="p-6 bg-zinc-50/50 dark:bg-zinc-900/30 flex flex-col justify-between space-y-4">
                    
                    {/* Seller details */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                          Informações do Vendedor
                        </h4>
                        <button
                          onClick={() => handleChat(order.seller_id, order.product_id)}
                          className="text-emerald-500 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300 p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition"
                          title="Conversar no Chat"
                        >
                          <MessageSquare className="w-4.5 h-4.5" />
                        </button>
                      </div>

                      <div className="space-y-1 text-sm">
                        <p className="font-semibold text-zinc-800 dark:text-zinc-200 leading-tight">{seller?.name || 'Vendedor'}</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{seller?.email}</p>
                        {seller?.phone && <p className="text-xs text-zinc-500 dark:text-zinc-400">{seller.phone}</p>}
                      </div>
                    </div>

                    {/* PIX Key Section */}
                    {order.status === 'pending' && (
                      <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-850">
                        <p className="text-xs font-bold text-zinc-500 dark:text-zinc-450 uppercase tracking-wider">
                          Chave PIX do Vendedor
                        </p>
                        {seller?.pixKey ? (
                          <div className="flex items-center justify-between gap-2 bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-100 dark:border-emerald-900/50 rounded-lg p-2 text-xs">
                            <span className="font-mono text-emerald-800 dark:text-emerald-400 select-all truncate max-w-[150px]">
                              {seller.pixKey}
                            </span>
                            <button
                              onClick={() => handleCopyPix(seller.pixKey, order.id)}
                              className="text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 p-1.5 rounded transition shrink-0"
                              title="Copiar PIX"
                            >
                              {copiedKey === order.id ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-rose-500 dark:text-rose-450 leading-snug">
                            Vendedor não cadastrou chave PIX. Entre em contato por chat.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Receipt Status or Upload Section */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-850">
                      {order.payment_receipt_url ? (
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Comprovante Enviado</p>
                          <a 
                            href={order.payment_receipt_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-500 hover:underline hover:text-emerald-650"
                          >
                            <FileText className="w-4 h-4" />
                            Visualizar Comprovante
                          </a>
                        </div>
                      ) : (
                        order.status === 'pending' && seller?.pixKey ? (
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Upload do Comprovante</p>
                            <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-500 hover:bg-emerald-50/10 dark:hover:bg-emerald-950/5 rounded-xl py-3 px-2 cursor-pointer transition">
                              <Upload className="w-5 h-5 text-zinc-400 dark:text-zinc-500 mb-1" />
                              <span className="text-xs text-zinc-600 dark:text-zinc-450 font-semibold text-center">
                                {uploadingOrderId === order.id ? 'Carregando...' : 'Selecionar Imagem'}
                              </span>
                              <input 
                                type="file" 
                                accept="image/*" 
                                className="hidden" 
                                disabled={uploadingOrderId === order.id}
                                onChange={(e) => handleFileUpload(order.id, e)}
                              />
                            </label>
                          </div>
                        ) : null
                      )}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
};
