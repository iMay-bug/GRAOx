import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Edit2 } from 'lucide-react';
import { ProfileImageUpload } from './ProfileImageUpload';

export const EditProfileModal = ({ isOpen, onClose, onSave }) => {
  const { user, toggle2FA } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || user?.email.split('@')[0] || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    profileImage: user?.profileImage || null,
    pixKey: user?.pixKey || '',
  });

  useEffect(() => {
    if (isOpen && user) {
      setFormData({
        name: user?.name || user?.email.split('@')[0] || '',
        email: user?.email || '',
        phone: user?.phone || '',
        bio: user?.bio || '',
        profileImage: user?.profileImage || null,
        pixKey: user?.pixKey || '',
      });
    }
  }, [isOpen, user]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleImageChange = (imageUrl) => {
    setFormData(prev => ({ ...prev, profileImage: imageUrl }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-2xl max-w-md w-full max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-zinc-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Edit2 size={24} />
            Editar Perfil
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <ProfileImageUpload
             userId={user?.id}
             currentImage={formData.profileImage}
             onImageChange={handleImageChange}
          />

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Nome
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Seu nome completo"
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              E-mail
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="seu@email.com"
              disabled
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg bg-gray-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 cursor-not-allowed"
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">E-mail não pode ser alterado</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Telefone
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="(11) 99999-9999"
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-800 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Biografia / Descrição
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              placeholder="Conte um pouco sobre você..."
              rows="3"
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-800 dark:text-white resize-none"
            />
          </div>

          {user?.userType === 'seller' && (
            <div>
              <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
                Chave PIX
              </label>
              <input
                type="text"
                name="pixKey"
                value={formData.pixKey}
                onChange={handleChange}
                placeholder="Sua chave PIX para receber pagamentos"
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-800 dark:text-white"
              />
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Os compradores visualizarão esta chave para realizar o pagamento do pedido.</p>
            </div>
          )}

          {/* 2FA Toggle Section */}
          <div className="border-t border-zinc-150 dark:border-zinc-800 pt-4 mt-4">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider mb-2">
              Segurança
            </h3>
            <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60">
              <div>
                <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                  Verificação de 2 Etapas (2FA)
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Exigir código temporário ao fazer login.
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggle2FA(user.id, !user.twoFactorEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  user?.twoFactorEnabled ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    user?.twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-zinc-700 rounded-lg text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-zinc-800 font-semibold transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-semibold transition"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
