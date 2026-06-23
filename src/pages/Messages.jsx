import React, { useEffect, useState } from 'react';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useMessaging } from '../context/MessagingContext';
import { ConversationsList } from '../components/MessageThread';

export const Messages = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { conversations, loadConversations, getUnreadCount } = useMessaging();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadConversations(user.id);
      setLoading(false);
    }
  }, [user?.id, loadConversations]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <MessageCircle size={48} className="mx-auto mb-4 text-zinc-300" />
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">Faça login para acessar suas mensagens</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-lg transition font-semibold"
          >
            Ir para Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white transition-colors duration-250">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-zinc-600 dark:text-zinc-400" />
          </button>
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">Minhas Mensagens</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mt-1">
              {conversations.length} conversa{conversations.length !== 1 ? 's' : ''}
              {getUnreadCount(user.id) > 0 && ` (${getUnreadCount(user.id)} n\u00e3o lida${getUnreadCount(user.id) !== 1 ? 's' : ''})`}
            </p>
          </div>
        </div>

        {/* Conversations List */}
        {loading ? (
          <div className="flex items-center justify-center h-96">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <ConversationsList userId={user.id} />
          </div>
        )}
      </div>
    </div>
  );
};
