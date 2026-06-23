import React, { useState, useEffect, useRef } from 'react';
import { Send, X, MessageCircle, Phone, Mail, AlertCircle } from 'lucide-react';
import { useMessaging } from '../context/MessagingContext';
import { useAuth } from '../context/AuthContext';

export const MessageThread = ({ conversationId, otherUser, onClose }) => {
  const { user } = useAuth();
  const { messages, sendMessage, markAsRead, loading } = useMessaging();
  const [inputValue, setInputValue] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const conversationMessages = messages[conversationId] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversationMessages]);

  useEffect(() => {
    // Marcar como lido quando abrir a conversa
    if (conversationId && user?.id) {
      markAsRead(conversationId, user.id);
    }
  }, [conversationId, user?.id, markAsRead]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !user?.id) return;

    setSending(true);
    try {
      await sendMessage(conversationId, user.id, inputValue);
      setInputValue('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      {/* Header */}
      <div className="bg-emerald-50 dark:bg-emerald-950/20 border-b border-zinc-200 dark:border-zinc-800 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          {otherUser?.profile_image && (
            <img
              src={otherUser.profile_image}
              alt={otherUser.name}
              className="w-10 h-10 rounded-full object-cover"
            />
          )}
          <div>
            <h3 className="font-bold text-zinc-900 dark:text-white text-sm">
              {otherUser?.name || 'Usuário'}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {otherUser?.email}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition"
        >
          <X size={18} className="text-zinc-500" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-50/50 dark:bg-zinc-950/50">
        {loading && conversationMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-zinc-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div>
        ) : conversationMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-500">
            <MessageCircle size={32} className="mb-2 text-zinc-300" />
            <p className="text-sm font-medium">Nenhuma mensagem ainda</p>
          </div>
        ) : (
          conversationMessages.map((msg, idx) => {
            const isCurrentUser = msg.sender_id === user?.id;
            return (
              <div
                key={msg.id || idx}
                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs rounded-lg px-4 py-2 text-sm ${
                    isCurrentUser
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  <p className="break-words">{msg.content}</p>
                  <span className={`text-xs mt-1 block ${isCurrentUser ? 'text-emerald-100' : 'text-zinc-400'}`}>
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 p-3 bg-white dark:bg-zinc-900">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Escreva sua mensagem..."
            disabled={sending}
            className="flex-1 px-4 py-2 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={sending || !inputValue.trim()}
            className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export const ConversationsList = ({ userId }) => {
  const { conversations, getUnreadCount, loadMessages } = useMessaging();
  const [selectedConversationId, setSelectedConversationId] = useState(null);

  const userConversations = conversations.filter(
    conv => conv.buyer_id === userId || conv.seller_id === userId
  );

  const getOtherUser = (conv) => {
    return conv.buyer_id === userId ? conv.seller : conv.buyer;
  };

  const handleSelectConversation = (conversationId) => {
    setSelectedConversationId(conversationId);
    loadMessages(conversationId);
  };

  if (selectedConversationId) {
    const conv = conversations.find(c => c.id === selectedConversationId);
    return (
      <MessageThread
        conversationId={selectedConversationId}
        otherUser={getOtherUser(conv)}
        onClose={() => setSelectedConversationId(null)}
      />
    );
  }

  return (
    <div className="space-y-2 max-h-[500px] overflow-y-auto">
      {userConversations.length === 0 ? (
        <div className="text-center py-8 text-zinc-500">
          <MessageCircle size={32} className="mx-auto mb-2 text-zinc-300" />
          <p className="text-sm">Nenhuma conversa ainda</p>
        </div>
      ) : (
        userConversations.map((conv) => {
          const otherUser = getOtherUser(conv);
          return (
            <button
              key={conv.id}
              onClick={() => handleSelectConversation(conv.id)}
              className="w-full p-3 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:border-emerald-500 dark:hover:border-emerald-500 transition text-left"
            >
              <div className="flex items-center gap-3">
                {otherUser?.profile_image && (
                  <img
                    src={otherUser.profile_image}
                    alt={otherUser?.name}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-white truncate">
                    {otherUser?.name || 'Usuário'}
                  </h4>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                    {conv.subject || `Conversa sobre produto`}
                  </p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                    {new Date(conv.last_message_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </button>
          );
        })
      )}
    </div>
  );
};
