import React, { useState, useEffect } from 'react';
import { X, Plus, Edit2, Trash2, Save, Copy, CheckCircle2 } from 'lucide-react';
import { useMessaging } from '../context/MessagingContext';
import { useAuth } from '../context/AuthContext';

export const AutoMessagesManager = () => {
  const { user } = useAuth();
  const { autoMessages, loadAutoMessages, saveAutoMessage, deleteAutoMessage } = useMessaging();
  const [editing, setEditing] = useState(null);
  const [formData, setFormData] = useState({
    trigger_type: 'welcome',
    message: '',
    is_enabled: true,
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadAutoMessages(user.id);
    }
  }, [user?.id, loadAutoMessages]);

  const triggerTypes = [
    { value: 'welcome', label: 'Mensagem de Boas-vindas', desc: 'Enviada quando um novo cliente abre conversa' },
    { value: 'inquiry', label: 'Resposta a Dúvidas', desc: 'Enviada automaticamente para perguntas frequentes' },
    { value: 'after-purchase', label: 'Pós-compra', desc: 'Enviada 24h após o pedido' },
    { value: 'custom', label: 'Personalizada', desc: 'Mensagem customizável para situações específicas' },
  ];

  const handleAddNew = () => {
    setEditing(null);
    setFormData({
      trigger_type: 'welcome',
      message: '',
      is_enabled: true,
    });
    setShowForm(true);
  };

  const handleEdit = (autoMsg) => {
    setEditing(autoMsg.id);
    setFormData({
      trigger_type: autoMsg.trigger_type,
      message: autoMsg.message,
      is_enabled: autoMsg.is_enabled,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.message.trim()) {
      alert('Mensagem não pode estar vazia');
      return;
    }

    await saveAutoMessage(
      user.id,
      formData.trigger_type,
      formData.message,
      formData.is_enabled
    );

    setShowForm(false);
    setEditing(null);
    setFormData({
      trigger_type: 'welcome',
      message: '',
      is_enabled: true,
    });
  };

  const handleDelete = async (autoMsgId) => {
    if (confirm('Tem certeza que deseja deletar esta mensagem automática?')) {
      await deleteAutoMessage(autoMsgId, user.id);
    }
  };

  const getTriggerLabel = (type) => {
    return triggerTypes.find(t => t.value === type)?.label || type;
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Mensagens Automáticas
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Configure respostas automáticas para engajar seus clientes
          </p>
        </div>
        {!showForm && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-lg transition font-semibold"
          >
            <Plus size={18} /> Adicionar Mensagem
          </button>
        )}
      </div>

      {/* Formulário */}
      {showForm && (
        <form onSubmit={handleSave} className="bg-zinc-50 dark:bg-zinc-800 p-6 rounded-lg border border-zinc-200 dark:border-zinc-700 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              Tipo de Mensagem
            </label>
            <select
              value={formData.trigger_type}
              onChange={(e) => setFormData({ ...formData, trigger_type: e.target.value })}
              className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {triggerTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            {triggerTypes.find(t => t.value === formData.trigger_type) && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                {triggerTypes.find(t => t.value === formData.trigger_type).desc}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2">
              Mensagem (máx 500 caracteres)
            </label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value.slice(0, 500) })}
              maxLength={500}
              rows={4}
              placeholder="Digite a mensagem que será enviada automaticamente..."
              className="w-full px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {formData.message.length}/500 caracteres
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.is_enabled}
              onChange={(e) => setFormData({ ...formData, is_enabled: e.target.checked })}
              className="w-4 h-4 rounded border-zinc-300 text-emerald-500 focus:ring-emerald-500"
            />
            <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Ativar esta mensagem automática
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-700">
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-lg transition font-semibold"
            >
              <Save size={18} /> Salvar Mensagem
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 flex items-center justify-center gap-2 bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600 text-zinc-900 dark:text-white px-4 py-2.5 rounded-lg transition font-semibold"
            >
              <X size={18} /> Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Lista de Mensagens Automáticas */}
      <div className="space-y-3">
        {autoMessages.length === 0 && !showForm ? (
          <div className="text-center py-8 text-zinc-500">
            <p>Nenhuma mensagem automática configurada ainda</p>
          </div>
        ) : (
          autoMessages.map(autoMsg => (
            <div
              key={autoMsg.id}
              className="bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg p-4 flex items-start justify-between gap-4 hover:border-emerald-500 dark:hover:border-emerald-500 transition"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  {autoMsg.is_enabled ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                      <CheckCircle2 size={14} /> Ativa
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400 text-xs font-semibold">
                      Inativa
                    </span>
                  )}
                  <span className="text-xs bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 px-2.5 py-0.5 rounded-full font-semibold">
                    {getTriggerLabel(autoMsg.trigger_type)}
                  </span>
                </div>
                <p className="text-sm text-zinc-700 dark:text-zinc-200 line-clamp-2">
                  {autoMsg.message}
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => handleEdit(autoMsg)}
                  className="p-2 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400 rounded-lg transition"
                  title="Editar"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(autoMsg.id)}
                  className="p-2 hover:bg-red-100 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg transition"
                  title="Deletar"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Templates Sugeridos */}
      {autoMessages.length < triggerTypes.length && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-2">
            Dica: Templates Sugeridos
          </p>
          <div className="text-xs text-blue-800 dark:text-blue-200 space-y-2">
            <p>
              <strong>Boas-vindas:</strong> Olá! Obrigado por entrar em contato. Como posso ajudar você com nossos produtos?
            </p>
            <p>
              <strong>Pós-compra:</strong> Sua compra chegou? Nos conte como foi sua experiência! Qualquer dúvida, estou aqui para ajudar.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
