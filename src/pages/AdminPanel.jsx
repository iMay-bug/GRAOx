import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { Users, UserCheck, ShieldAlert, ArrowLeft, ToggleLeft, ToggleRight, Trash2, Eye } from 'lucide-react';

const ADMIN_EMAILS = ['mayknaua@gmail.com', 'carolinaneiva02@gmail.com'];

export const AdminPanel = () => {
  const { user, impersonateUser } = useAuth();
  const navigate = useNavigate();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Restrict access to authorized admins
  useEffect(() => {
    if (!user || !ADMIN_EMAILS.includes(user.email)) {
      navigate('/');
    }
  }, [user, navigate]);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      if (supabase) {
        const { data, error: fetchError } = await supabase
          .from('users')
          .select('*')
          .order('created_at', { ascending: false });

        if (fetchError) throw fetchError;
        setUsersList(data || []);
      } else {
        throw new Error('Supabase client not initialized');
      }
    } catch (err) {
      console.warn('Could not fetch users from Supabase, loading from LocalStorage:', err);
      // Fallback
      const localUsers = JSON.parse(localStorage.getItem('all_registered_users') || '[]');
      // Add default users if missing
      const defaults = [
        { id: 'admin-master-id', email: 'mayknaua@gmail.com', name: 'Mayk Naua', user_type: 'seller', created_at: new Date() },
        { id: 'admin-carolina-id', email: 'carolinaneiva02@gmail.com', name: 'Carolina Neiva', user_type: 'seller', created_at: new Date() },
        { id: 'seller-1-id', email: 'agro.premium@example.com', name: 'João Silva', user_type: 'seller', created_at: new Date() },
        { id: 'seller-2-id', email: 'terra.verde@example.com', name: 'Maria Santos', user_type: 'seller', created_at: new Date() }
      ];
      
      const merged = [...defaults];
      localUsers.forEach(lu => {
        if (!merged.some(m => m.email === lu.email)) {
          merged.push({
            id: lu.id,
            email: lu.email,
            name: lu.name,
            phone: lu.phone,
            bio: lu.bio,
            profile_image: lu.profileImage,
            user_type: lu.userType,
            created_at: lu.createdAt
          });
        }
      });
      
      setUsersList(merged);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleImpersonate = (targetUser) => {
    try {
      impersonateUser(targetUser);
      setSuccess(`Navegando agora como: ${targetUser.name || targetUser.email}`);
      setTimeout(() => {
        const role = targetUser.user_type || targetUser.userType;
        navigate(role === 'seller' ? '/seller/dashboard' : '/');
      }, 1000);
    } catch (err) {
      setError('Erro ao impersonar usuário.');
    }
  };

  const handleToggleRole = async (targetUser) => {
    const newRole = targetUser.user_type === 'seller' ? 'buyer' : 'seller';
    try {
      if (supabase) {
        const { error: updateError } = await supabase
          .from('users')
          .update({ user_type: newRole })
          .eq('id', targetUser.id);

        if (updateError) throw updateError;
      }
      
      // Update local state
      setUsersList(usersList.map(u => u.id === targetUser.id ? { ...u, user_type: newRole } : u));
      setSuccess(`Cargo alterado com sucesso para ${newRole}!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.warn('Could not update role in Supabase, updating locally:', err);
      // Fallback update in LocalStorage
      const localUsersKey = 'all_registered_users';
      const localUsers = JSON.parse(localStorage.getItem(localUsersKey) || '[]');
      const index = localUsers.findIndex(u => u.id === targetUser.id);
      if (index !== -1) {
        localUsers[index].userType = newRole;
        localStorage.setItem(localUsersKey, JSON.stringify(localUsers));
      }
      setUsersList(usersList.map(u => u.id === targetUser.id ? { ...u, user_type: newRole } : u));
      setSuccess(`Cargo alterado localmente para ${newRole}!`);
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (userId === 'admin-master-id' || userId === user.id) {
      setError('Você não pode excluir a sua própria conta de administrador!');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!window.confirm('Tem certeza que deseja excluir permanentemente este usuário?')) return;

    try {
      if (supabase) {
        const { error: deleteError } = await supabase
          .from('users')
          .delete()
          .eq('id', userId);

        if (deleteError) throw deleteError;
      }

      setUsersList(usersList.filter(u => u.id !== userId));
      setSuccess('Usuário excluído com sucesso!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.warn('Could not delete user from Supabase, deleting locally:', err);
      // Fallback LocalStorage
      const localUsersKey = 'all_registered_users';
      const localUsers = JSON.parse(localStorage.getItem(localUsersKey) || '[]');
      const updated = localUsers.filter(u => u.id !== userId);
      localStorage.setItem(localUsersKey, JSON.stringify(updated));

      setUsersList(usersList.filter(u => u.id !== userId));
      setSuccess('Usuário excluído localmente!');
      setTimeout(() => setSuccess(''), 3000);
    }
  };

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) return null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Top bar navigation */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 hover:underline mb-8 font-semibold"
        >
          <ArrowLeft size={18} />
          Voltar para a Loja
        </button>

        {/* Dashboard Title Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <Users size={36} />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Painel Administrativo</h1>
              <p className="text-zinc-500 dark:text-zinc-400 mt-1">Gerenciamento master e impersonação de usuários do GRAOx</p>
            </div>
          </div>
          <div className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold px-4 py-2 rounded-xl text-sm flex items-center gap-2 self-start md:self-center">
            <UserCheck size={18} />
            Admin Master
          </div>
        </div>

        {/* System Feedback */}
        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400 px-4 py-3 rounded-xl mb-6 font-semibold animate-fade-in">
            ✓ {success}
          </div>
        )}

        {error && (
          <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-400 px-4 py-3 rounded-xl mb-6 font-semibold animate-shake">
            ✗ {error}
          </div>
        )}

        {/* Users Table */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/50">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users size={20} className="text-zinc-400" />
              Usuários Cadastrados ({usersList.length})
            </h2>
            <button
              onClick={loadUsers}
              className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              Atualizar Tabela
            </button>
          </div>

          {loading ? (
            <div className="py-20 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-500 mx-auto mb-4"></div>
              <p className="text-zinc-500">Carregando usuários...</p>
            </div>
          ) : usersList.length > 0 ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider bg-zinc-50/50 dark:bg-zinc-900/20">
                      <th className="py-4 px-6">Avatar & Nome</th>
                      <th className="py-4 px-6">E-mail</th>
                      <th className="py-4 px-6">Tipo / Cargo</th>
                      <th className="py-4 px-6">Telefone & Bio</th>
                      <th className="py-4 px-6 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {usersList.map((targetUser) => {
                      const isSelf = ADMIN_EMAILS.includes(targetUser.email);
                      const userRole = targetUser.user_type || targetUser.userType;
                      
                      return (
                        <tr
                          key={targetUser.id}
                          className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40 transition-colors"
                        >
                          {/* Avatar & Nome */}
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full border-2 border-emerald-500/30 overflow-hidden shrink-0 flex items-center justify-center bg-emerald-500 text-white font-bold text-sm">
                                {targetUser.profile_image || targetUser.profileImage ? (
                                  <img
                                    src={targetUser.profile_image || targetUser.profileImage}
                                    alt={targetUser.name || targetUser.email}
                                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop'; }}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  (targetUser.name || targetUser.email)?.charAt(0).toUpperCase()
                                )}
                              </div>
                              <div>
                                <p className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                                  {targetUser.name || 'Sem nome'}
                                  {isSelf && (
                                    <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded">
                                      Você
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-zinc-500 dark:text-zinc-400">ID: {targetUser.id}</p>
                              </div>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="py-4 px-6 font-medium">
                            {targetUser.email}
                          </td>

                          {/* Role (Buyer / Seller) */}
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                              userRole === 'seller'
                                ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400'
                                : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'
                            }`}>
                              {userRole === 'seller' ? 'Vendedor' : 'Cliente'}
                            </span>
                          </td>

                          {/* Telefone & Bio */}
                          <td className="py-4 px-6 max-w-xs">
                            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                              {targetUser.phone || 'Sem telefone'}
                            </p>
                            <p className="text-xs text-zinc-400 dark:text-zinc-500 truncate mt-0.5" title={targetUser.bio}>
                              {targetUser.bio || 'Sem biografia.'}
                            </p>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-6">
                            <div className="flex items-center justify-center gap-2">
                              {/* Impersonate Button (Virar) */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleImpersonate(targetUser)}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition shadow-sm hover:shadow"
                                  title="Acessar conta deste usuário"
                                >
                                  <Eye size={14} />
                                  Virar Usuário
                                </button>
                              )}

                              {/* Toggle Role Button */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleToggleRole(targetUser)}
                                  className="p-2 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition"
                                  title="Alternar Cargo (Comprador/Vendedor)"
                                >
                                  {userRole === 'seller' ? <ToggleRight size={20} className="text-indigo-500" /> : <ToggleLeft size={20} className="text-emerald-500" />}
                                </button>
                              )}

                              {/* Delete Button */}
                              {!isSelf && (
                                <button
                                  onClick={() => handleDeleteUser(targetUser.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition"
                                  title="Excluir Usuário permanentemente"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}

                              {isSelf && (
                                <span className="text-xs text-zinc-400 italic">Sem ações</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards View */}
              <div className="block md:hidden px-4 divide-y divide-zinc-200 dark:divide-zinc-800">
                {usersList.map((targetUser) => {
                  const isSelf = ADMIN_EMAILS.includes(targetUser.email);
                  const userRole = targetUser.user_type || targetUser.userType;
                  
                  return (
                    <div key={targetUser.id} className="py-5 flex flex-col gap-4">
                      {/* Avatar, Name, Role */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full border-2 border-emerald-500/30 overflow-hidden shrink-0 flex items-center justify-center bg-emerald-500 text-white font-bold text-base">
                          {targetUser.profile_image || targetUser.profileImage ? (
                            <img
                              src={targetUser.profile_image || targetUser.profileImage}
                              alt={targetUser.name || targetUser.email}
                              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop'; }}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            (targetUser.name || targetUser.email)?.charAt(0).toUpperCase()
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
                            {targetUser.name || 'Sem nome'}
                            {isSelf && (
                              <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold px-1.5 py-0.5 rounded">
                                Você
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{targetUser.email}</p>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 mt-1 rounded-full text-[10px] font-extrabold ${
                            userRole === 'seller'
                              ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-400'
                              : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'
                          }`}>
                            {userRole === 'seller' ? '🏪 Vendedor' : '🛍️ Cliente'}
                          </span>
                        </div>
                      </div>

                      {/* Phone & Bio */}
                      <div className="bg-zinc-50 dark:bg-zinc-950/50 p-4 rounded-2xl border border-zinc-150 dark:border-zinc-850 text-xs space-y-1.5">
                        <p className="text-zinc-700 dark:text-zinc-300">
                          <strong className="font-bold">Telefone:</strong> {targetUser.phone || 'Sem telefone'}
                        </p>
                        <p className="text-zinc-650 dark:text-zinc-450 leading-relaxed">
                          <strong className="font-bold">Bio:</strong> {targetUser.bio || 'Sem biografia.'}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 justify-end">
                        {isSelf ? (
                          <span className="text-xs text-zinc-400 italic py-2">Sem ações</span>
                        ) : (
                          <>
                            {/* Toggle Role */}
                            <button
                              onClick={() => handleToggleRole(targetUser)}
                              className="px-3.5 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 rounded-xl text-xs font-bold transition flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300"
                            >
                              {userRole === 'seller' ? 'Tornar Cliente' : 'Tornar Vendedor'}
                            </button>

                            {/* Impersonate */}
                            <button
                              onClick={() => handleImpersonate(targetUser)}
                              className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                            >
                              <Eye size={14} />
                              Acessar
                            </button>

                            {/* Delete */}
                            <button
                              onClick={() => handleDeleteUser(targetUser.id)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition flex items-center justify-center border border-zinc-250 dark:border-zinc-800"
                              title="Excluir"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="text-center py-20">
              <ShieldAlert className="mx-auto text-zinc-300 dark:text-zinc-700 mb-4" size={48} />
              <p className="text-zinc-500 dark:text-zinc-400 font-semibold">Nenhum usuário registrado encontrado.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
