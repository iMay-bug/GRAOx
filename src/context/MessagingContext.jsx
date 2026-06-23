import React, { createContext, useContext, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const MessagingContext = createContext();

// Gerar UUID v4
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0,
      v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const MessagingProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState({});
  const [autoMessages, setAutoMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Carregar conversas do usuário
  const loadConversations = useCallback(async (userId) => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data, error: err } = await supabase
        .from('conversations')
        .select(`
          *,
          buyer:users!buyer_id(id, name, profile_image),
          seller:users!seller_id(id, name, profile_image),
          product:products(id, name, image)
        `)
        .or(`buyer_id.eq.${userId},seller_id.eq.${userId}`)
        .order('last_message_at', { ascending: false });

      if (err) throw err;
      setConversations(data || []);
    } catch (err) {
      console.error('Erro ao carregar conversas:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Carregar mensagens de uma conversa
  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    try {
      const { data, error: err } = await supabase
        .from('messages')
        .select(`
          *,
          sender:users!sender_id(id, name, profile_image)
        `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (err) throw err;
      setMessages(prev => ({
        ...prev,
        [conversationId]: data || []
      }));
      return data || [];
    } catch (err) {
      console.error('Erro ao carregar mensagens:', err);
      setError(err.message);
    }
  }, []);

  // Criar ou obter conversa
  const getOrCreateConversation = useCallback(async (buyerId, sellerId, productId = null) => {
    try {
      if (!supabase) {
        throw new Error('Supabase não foi inicializado');
      }

      // Validar IDs
      if (!buyerId || !sellerId) {
        throw new Error('IDs de comprador e vendedor são obrigatórios');
      }

      // Procurar conversa existente
      const { data: existing, error: findError } = await supabase
        .from('conversations')
        .select('*')
        .eq('buyer_id', buyerId)
        .eq('seller_id', sellerId)
        .eq('product_id', productId)
        .maybeSingle();

      if (findError && findError.code !== 'PGRST116') {
        throw findError;
      }

      if (existing) {
        console.log('Conversa existente encontrada:', existing.id);
        return existing;
      }

      // Criar nova conversa
      const newConversationId = generateUUID();
      console.log('Criando nova conversa com ID:', newConversationId);

      const { data: newConv, error: insertError } = await supabase
        .from('conversations')
        .insert({
          id: newConversationId,
          buyer_id: buyerId,
          seller_id: sellerId,
          product_id: productId,
          subject: `Conversa sobre produto`,
        })
        .select()
        .single();

      if (insertError) {
        console.error('Erro ao inserir conversa no Supabase:', insertError);
        throw insertError;
      }

      console.log('Conversa criada com sucesso:', newConv);
      return newConv;
    } catch (err) {
      console.error('Erro ao criar/obter conversa:', err);
      setError(err.message);
      throw err;
    }
  }, []);

  // Enviar mensagem
  const sendMessage = useCallback(async (conversationId, senderId, content, type = 'text') => {
    if (!content.trim()) return;
    
    try {
      const messageId = Math.random().toString(36).substr(2, 9);

      // Inserir mensagem
      const { data: message, error: msgErr } = await supabase
        .from('messages')
        .insert({
          id: messageId,
          conversation_id: conversationId,
          sender_id: senderId,
          content: content.trim(),
          type: type,
        })
        .select(`
          *,
          sender:users!sender_id(id, name, profile_image)
        `)
        .single();

      if (msgErr) throw msgErr;

      // Atualizar última mensagem da conversa
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversationId);

      // Adicionar mensagem ao estado
      setMessages(prev => ({
        ...prev,
        [conversationId]: [...(prev[conversationId] || []), message]
      }));

      return message;
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err);
      setError(err.message);
    }
  }, []);

  // Marcar mensagens como lidas
  const markAsRead = useCallback(async (conversationId, userId) => {
    try {
      // Marcar mensagens como lidas
      await supabase
        .from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId)
        .eq('is_read', false);

      // Atualizar timestamp de leitura na conversa
      const { data: conv } = await supabase
        .from('conversations')
        .select('buyer_id, seller_id')
        .eq('id', conversationId)
        .single();

      if (conv) {
        const readField = conv.buyer_id === userId ? 'buyer_read_at' : 'seller_read_at';
        await supabase
          .from('conversations')
          .update({ [readField]: new Date().toISOString() })
          .eq('id', conversationId);
      }
    } catch (err) {
      console.error('Erro ao marcar como lido:', err);
    }
  }, []);

  // Carregar mensagens automáticas do vendedor
  const loadAutoMessages = useCallback(async (sellerId) => {
    if (!sellerId) return;
    try {
      const { data, error: err } = await supabase
        .from('auto_messages')
        .select('*')
        .eq('seller_id', sellerId);

      if (err) throw err;
      setAutoMessages(data || []);
    } catch (err) {
      console.error('Erro ao carregar mensagens automáticas:', err);
    }
  }, []);

  // Criar/atualizar mensagem automática
  const saveAutoMessage = useCallback(async (sellerId, triggerType, message, isEnabled = true) => {
    try {
      const id = Math.random().toString(36).substr(2, 9);
      
      const { data, error: err } = await supabase
        .from('auto_messages')
        .upsert({
          id,
          seller_id: sellerId,
          trigger_type: triggerType,
          message: message.trim(),
          is_enabled: isEnabled,
        })
        .select()
        .single();

      if (err) throw err;
      
      // Recarregar auto messages
      await loadAutoMessages(sellerId);
      return data;
    } catch (err) {
      console.error('Erro ao salvar mensagem automática:', err);
      setError(err.message);
    }
  }, [loadAutoMessages]);

  // Deletar mensagem automática
  const deleteAutoMessage = useCallback(async (autoMessageId, sellerId) => {
    try {
      const { error: err } = await supabase
        .from('auto_messages')
        .delete()
        .eq('id', autoMessageId);

      if (err) throw err;
      
      await loadAutoMessages(sellerId);
    } catch (err) {
      console.error('Erro ao deletar mensagem automática:', err);
    }
  }, [loadAutoMessages]);

  // Contar mensagens não lidas
  const getUnreadCount = useCallback((userId) => {
    return conversations.filter(conv => {
      const isRecipient = (conv.buyer_id === userId && !conv.buyer_read_at) || 
                          (conv.seller_id === userId && !conv.seller_read_at);
      return isRecipient;
    }).length;
  }, [conversations]);

  return (
    <MessagingContext.Provider value={{
      conversations,
      messages,
      autoMessages,
      loading,
      error,
      loadConversations,
      loadMessages,
      getOrCreateConversation,
      sendMessage,
      markAsRead,
      loadAutoMessages,
      saveAutoMessage,
      deleteAutoMessage,
      getUnreadCount,
    }}>
      {children}
    </MessagingContext.Provider>
  );
};

export const useMessaging = () => {
  const context = useContext(MessagingContext);
  if (!context) {
    throw new Error('useMessaging deve ser usado dentro de MessagingProvider');
  }
  return context;
};
