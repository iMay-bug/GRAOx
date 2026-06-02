import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { Moon, Sun, LogOut, Home, ShoppingCart, ShieldAlert } from 'lucide-react';
import { EditProfileModal } from './EditProfileModal';
import logoImg from '../images/agro.jpeg';

export const Header = () => {
  const { user, logout, darkMode, toggleDarkMode, updateProfile } = useAuth();
  const { cart } = useProducts();
  const [showEditModal, setShowEditModal] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shadow-sm sticky top-0 z-50 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Brand logo & title */}
        <Link to="/" className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5">
          <img src={logoImg} alt="AGROx Logo" className="w-9 h-9 rounded-lg object-cover shadow-sm border border-emerald-500/20" />
          <span className="tracking-tight font-extrabold text-zinc-900 dark:text-zinc-50">AGRO<span className="text-emerald-500">x</span></span>
        </Link>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5 font-medium transition"
          >
            <Home size={18} /> Loja
          </Link>
          {user?.userType === 'seller' && (
            <Link
              to="/seller/dashboard"
              className="text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition"
            >
              Dashboard
            </Link>
          )}
          {user?.email === 'mayknaua@gmail.com' && (
            <Link
              to="/admin"
              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-bold flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 transition"
            >
              <ShieldAlert size={16} />
              Painel Admin
            </Link>
          )}
        </nav>

        {/* Header Right Actions */}
        <div className="flex items-center gap-4">
          {user?.userType === 'buyer' && (
            <Link
              to="/cart"
              className="relative p-2 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
              title="Ver Carrinho"
            >
              <ShoppingCart size={24} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-yellow-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition duration-200"
            title={darkMode ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* User profile section */}
          {user && (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">{user.name || user.email}</p>
                <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                  {user.userType === 'seller' ? 'Vendedor' : 'Cliente'}
                </p>
              </div>
              
              <button
                onClick={() => setShowEditModal(true)}
                className="relative w-10 h-10 rounded-full border-2 border-emerald-500 hover:border-emerald-600 hover:scale-105 transition-all overflow-hidden flex-shrink-0"
                title="Editar Perfil"
              >
                {user.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.name || user.email}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-emerald-500 flex items-center justify-center text-white font-semibold text-sm">
                    {(user.name || user.email)?.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>
              
              <button
                onClick={logout}
                className="p-2 text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 transition"
                title="Sair da Conta"
              >
                <LogOut size={20} />
              </button>
            </div>
          )}

          {/* Edit Profile Modal */}
          <EditProfileModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSave={updateProfile}
          />
        </div>
      </div>
    </header>
  );
};
