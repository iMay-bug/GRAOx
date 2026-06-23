import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, X, Send, Sparkles, Loader, Gift, CreditCard, Phone, TreePine, ShoppingBag, MessageSquare } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useAuth } from '../context/AuthContext';

export const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userName, setUserName] = useState(null);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Olá! Sou o assistente virtual do **GRAOx**. Estou aqui para ajudar você a encontrar sementes, fertilizantes, entender o frete ou tirar qualquer dúvida. Como posso ajudar hoje?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const { products } = useProducts();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Prefer auth user name; fallback to locally stored chatbot name only if user is not logged in
  useEffect(() => {
    if (user?.name) {
      if (user.name !== userName) {
        setUserName(user.name);
        localStorage.setItem('chatbot_user_name', user.name);
      }
      return;
    }

    const storedName = localStorage.getItem('chatbot_user_name');
    if (!userName && storedName) {
      setUserName(storedName);
    }
  }, [user, userName]);

  const quickReplies = [
    { label: 'Dicas de Cultivo', val: 'cultivo' },
    { label: 'Listar Produtos', val: 'produtos' },
    { label: 'Formas de Pagamento', val: 'pagamento' },
    { label: 'Cupom de Desconto', val: 'cupom' },
    { label: 'Falar com Suporte', val: 'suporte' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (textToSend) => {
    const userText = textToSend || inputValue.trim();
    if (!userText) return;

    // Add user message
    const newMsg = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: userText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMsg]);
    setInputValue('');
    setIsTyping(true);

    // Simulate typing and processing
    setTimeout(() => {
      // Process Name Recognition
      const nameMatch = userText.match(/(?:meu nome é|me chamo|sou o|sou a|aqui é o|aqui é a|me chama de)\s+([a-zA-Zá-úÁ-Úâ-ûÂ-Ûã-õÃ-Õ\s]+)/i);
      let detectedName = null;
      if (nameMatch && nameMatch[1]) {
        detectedName = nameMatch[1].trim().split(' ')[0]; // Take first name
        setUserName(detectedName);
        localStorage.setItem('chatbot_user_name', detectedName);
      }

      const botResponseData = getBotResponse(userText, detectedName);
      
      const botMsg = {
        id: Math.random().toString(36).substr(2, 9),
        sender: 'bot',
        text: botResponseData.text,
        type: botResponseData.type || 'text',
        productsList: botResponseData.productsList || null,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1000);
  };

  const getBotResponse = (query, newlyDetectedName) => {
    const text = query.toLowerCase().trim();
    const activeName = newlyDetectedName || userName;
    const namePrefix = activeName ? `Olá, **${activeName}**! ` : '';

    // If name was just detected
    if (newlyDetectedName) {
      return {
        text: `Prazer em conhecer você, **${newlyDetectedName}**! Agora que nos conhecemos, como posso te ajudar na sua lavoura hoje?\n\nVocê pode me perguntar sobre sementes, fertilizantes ou pedir dicas de cultivo!`,
        type: 'text'
      };
    }

    // Quick Action: LIST ALL PRODUCTS
    if (text === 'produtos' || text.includes('listar produtos') || text.includes('quais produtos') || text.includes('o que tem à venda') || text.includes('catalogo') || text.includes('catálogo') || text.includes('loja')) {
      return {
        text: `${namePrefix}Aqui está o catálogo completo de insumos agrícolas disponíveis no **GRAOx**! Você pode clicar em qualquer um para ver especificações e calcular frete:`,
        type: 'products',
        productsList: products
      };
    }

    // Quick Action: CULTIVO / TIPS
    if (text === 'cultivo' || text.includes('dicas de cultivo') || text.includes('como plantar') || text.includes('dica de plantio')) {
      return {
        text: `${namePrefix}Escolha uma cultura para receber dicas especializadas:\n\n• Digite **soja** para ver dicas de soja.\n• Digite **milho** para sementes e cultivo de milho.\n• Digite **café** para cuidados com café.\n• Digite **tomate** para dicas de hortaliças.`,
        type: 'text'
      };
    }

    // Quick Action: PAYMENTS
    if (text === 'pagamento' || text.includes('formas de pagamento') || text.includes('cartao') || text.includes('cartão') || text.includes('pix') || text.includes('boleto')) {
      return {
        text: `${namePrefix}No **GRAOx** tornamos o pagamento simples e seguro! Aceitamos:\n\n• **PIX:** com aprovação imediata para agilizar o envio.\n• **Cartão de Crédito:** parcelamento em até 12x sem juros (todas as bandeiras).\n• **Boleto Bancário:** à vista, compensação em até 48 horas úteis.`,
        type: 'text'
      };
    }

    // Quick Action: DISCOUNT COUPON
    if (text === 'cupom' || text.includes('desconto') || text.includes('promoção') || text.includes('cupom de desconto') || text.includes('barato')) {
      return {
        text: `${namePrefix}Parabéns! Preparei um cupom especial para você economizar hoje!\n\nUse o código **GRAOX10** no campo de cupom ao finalizar suas compras para ganhar **10% de desconto** em qualquer insumo agrícola.`,
        type: 'text'
      };
    }

    // Quick Action: SUPPORT
    if (text === 'suporte' || text.includes('falar com suporte') || text.includes('contato') || text.includes('telefone') || text.includes('email') || text.includes('ajuda')) {
      return {
        text: `${namePrefix}Nossa equipe técnica e comercial está sempre pronta para ajudar você:\n\n• **E-mail:** suporte@graox.com\n• **Telefone/WhatsApp:** (11) 99999-8888\n• **Horário:** Segunda a Sexta, das 08:00 às 18:00.`,
        type: 'text'
      };
    }

    // Conversational Specific Crops
    if (text.includes('soja')) {
      const npk = products.find(p => p.name.toLowerCase().includes('npk'));
      return {
        text: `**Dica para Soja:** A soja exige solos corrigidos (pH entre 6.0 e 6.5) e alta demanda de fósforo e potássio. Recomendo adubar com nosso **${npk?.name || 'Fertilizante NPK'}** na base do sulco antes do plantio para fortalecer a germinação.`,
        type: 'text'
      };
    }

    if (text.includes('café') || text.includes('cafe')) {
      return {
        text: `**Dica para Café:** O café necessita de controle fitossanitário preventivo contra a ferrugem e a broca. Nosso **Defensivo Agrícola Especial** é uma excelente barreira protetora para suas sacas de café renderem mais.`,
        type: 'text'
      };
    }

    if (text.includes('tomate')) {
      return {
        text: `**Dica para Tomate:** O tomateiro é altamente sensível a fungos em épocas chuvosas. Mantenha as folhas secas através de irrigação por gotejamento e faça podas de limpeza regulares para melhorar a ventilação.`,
        type: 'text'
      };
    }

    // Dynamic Product Search Match
    if (text.includes('milho')) {
      const milho = products.find(p => p.name.toLowerCase().includes('milho'));
      if (milho) {
        return {
          text: `Encontrei este produto ideal no nosso catálogo:\n\n**${milho.name}**\nPreço: R$ ${milho.price.toFixed(2)}\nFrete: R$ ${milho.shipping.toFixed(2)} por unidade.\n\n*Ele rende até 50 hectares e tem ciclo de 120 dias.*`,
          type: 'products',
          productsList: [milho]
        };
      }
    }

    if (text.includes('npk') || text.includes('adubo') || text.includes('fertilizante')) {
      const npk = products.find(p => p.name.toLowerCase().includes('npk') || p.name.toLowerCase().includes('fertilizante'));
      if (npk) {
        return {
          text: `Encontrei o adubo mais recomendado para sua terra:\n\n**${npk.name}**\nPreço: R$ ${npk.price.toFixed(2)}\nFrete: R$ ${npk.shipping.toFixed(2)}\n\n*Contém Nitrogênio, Fósforo e Potássio balanceados.*`,
          type: 'products',
          productsList: [npk]
        };
      }
    }

    if (text.includes('defensivo') || text.includes('veneno') || text.includes('inseticida') || text.includes('pulverizar')) {
      const def = products.find(p => p.name.toLowerCase().includes('defensivo') || p.name.toLowerCase().includes('especial'));
      if (def) {
        return {
          text: `Encontrei o protetor ideal para combater pragas:\n\n**${def.name}**\nPreço: R$ ${def.price.toFixed(2)}\nFrete: R$ ${def.shipping.toFixed(2)}\n\n*Volume: 1 Litro, ampla cobertura contra insetos.*`,
          type: 'products',
          productsList: [def]
        };
      }
    }

    // Standard Conversational Greetings
    if (text.includes('olá') || text.includes('oi') || text.includes('ola') || text.includes('como vai') || text.includes('hello') || text.includes('bom dia') || text.includes('boa tarde')) {
      return {
        text: `Olá! Fico muito contente em falar com você. Sou o assistente de campo do **GRAOx**!\n\nComo posso ajudar você hoje nas suas escolhas agrícolas? Escolha uma opção abaixo ou me diga seu nome.`,
        type: 'text'
      };
    }

    if (text.includes('obrigado') || text.includes('valeu') || text.includes('agradeço') || text.includes('obrigada')) {
      return {
        text: `De nada! É sempre um prazer enorme auxiliar na produtividade da sua lavoura. Se precisar de mais alguma dica ou produto, estarei por aqui. Boas colheitas!`,
        type: 'text'
      };
    }

    // Default Fallback
    return {
      text: `${namePrefix}Entendi sua mensagem. Sou o assistente de campo digital especializado da **GRAOx**. Para te ajudar melhor, você pode:\\n\\n1. Escrever o nome de um produto (ex: **"milho"** ou **"adubo"**).\\n2. Escrever uma cultura (ex: **"soja"** ou **"café"**).\\n3. Clicar em um dos atalhos rápidos de navegação e ofertas abaixo!`,
      type: 'text'
    };
  };

  // Convert markdown bold to HTML strong for rendering
  const renderMessageText = (msgText) => {
    if (!msgText) return '';
    const parts = msgText.split('**');
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-bold text-emerald-600 dark:text-emerald-400">{part}</strong> : part);
  };

  const handleProductClick = (productId) => {
    setIsOpen(false);
    navigate(`/product/${productId}`);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans flex flex-col items-end">
      
      {/* Expanded Chatbox Window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[390px] h-[520px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden mb-4 animate-fade-in-up">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-5 py-4 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border border-white/10 shadow-inner relative">
                <Bot size={22} className="text-white" />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 border-2 border-emerald-600 rounded-full animate-pulse"></span>
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide flex items-center gap-1.5">
                  Assistente GRAOx
                  <Sparkles size={13} className="text-yellow-300 animate-pulse" />
                </h3>
                <p className="text-[10px] text-emerald-100 font-medium">Suporte Técnico & Consultoria de Campo</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition"
              title="Fechar chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50/50 dark:bg-zinc-950/20">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} w-full`}
              >
                {/* Bubble Text */}
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                  msg.sender === 'user'
                    ? 'bg-emerald-500 text-white rounded-tr-none'
                    : 'bg-white dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 text-zinc-800 dark:text-zinc-150 rounded-tl-none'
                }`}>
                  <p className="leading-relaxed whitespace-pre-line text-[13px]">{renderMessageText(msg.text)}</p>
                </div>

                {/* Render Interactive Product Recommendations Card List */}
                {msg.type === 'products' && msg.productsList && msg.productsList.length > 0 && (
                  <div className="w-full mt-3 flex flex-col gap-2.5 max-w-[90%]">
                    {msg.productsList.map(prod => (
                      <div
                        key={prod.id}
                        onClick={() => handleProductClick(prod.id)}
                        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 flex gap-3 shadow-sm hover:border-emerald-500 dark:hover:border-emerald-500 hover:shadow-md cursor-pointer transition-all duration-200 group"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&h=400&fit=crop'; }}
                          className="w-12 h-12 object-cover rounded-lg bg-zinc-100 border border-zinc-200 dark:border-zinc-800 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate group-hover:text-emerald-500 transition">
                            {prod.name}
                          </h4>
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 truncate">{prod.sellerName || prod.seller}</p>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">R$ {prod.price.toFixed(2)}</span>
                            <span className="text-[9px] text-zinc-500 font-bold bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded flex items-center gap-0.5"><ShoppingBag size={8}/> Ver Insumo</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Timestamp */}
                <span className="text-[9px] text-zinc-400 dark:text-zinc-500 mt-1 px-1">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}

            {/* Simulated Typing Indicator */}
            {isTyping && (
              <div className="flex flex-col items-start">
                <div className="bg-white dark:bg-zinc-850 border border-zinc-150 dark:border-zinc-800 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-75"></span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-150"></span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-300"></span>
                  </div>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">Digitando...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Navigation Chips */}
          <div className="px-4 py-3 bg-white dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-850 flex gap-2 overflow-x-auto scrollbar-hide">
            {quickReplies.map(qr => {
              let IconComponent = Sparkles;
              if (qr.val === 'produtos') IconComponent = ShoppingBag;
              if (qr.val === 'pagamento') IconComponent = CreditCard;
              if (qr.val === 'cupom') IconComponent = Gift;
              if (qr.val === 'suporte') IconComponent = Phone;
              if (qr.val === 'cultivo') IconComponent = TreePine;

              return (
                <button
                  key={qr.val}
                  onClick={() => handleSend(qr.label)}
                  className="shrink-0 bg-zinc-50 hover:bg-emerald-50 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 rounded-full text-xs font-semibold hover:border-emerald-400 dark:hover:border-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex items-center gap-1.5"
                >
                  <IconComponent size={12} className="text-emerald-500" />
                  {qr.label}
                </button>
              );
            })}
          </div>

          {/* Input Panel Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white dark:bg-zinc-900 border-t border-zinc-150 dark:border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={userName ? `Fale com a gente, ${userName}...` : "Digite seu nome ou dúvida agrícola..."}
              className="flex-1 px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white text-sm"
            />
            <button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 rounded-xl transition flex items-center justify-center shadow-sm"
              title="Enviar mensagem"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Action Button Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-tr from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200 relative group border border-emerald-400/20"
        title="Assistente de Campo GRAOx"
      >
        {isOpen ? (
          <X size={26} className="animate-fade-in" />
        ) : (
          <>
            <MessageSquare size={26} className="animate-fade-in" />
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center shadow animate-bounce-subtle">
              1
            </span>
          </>
        )}
      </button>

    </div>
  );
};
export default Chatbot;
