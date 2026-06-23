import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { useMessaging } from '../context/MessagingContext';
import { Moon, Sun, LogOut, Home, ShoppingCart, ShieldAlert, Menu, X, LayoutDashboard, MessageCircle, Settings, FileText } from 'lucide-react';
import { EditProfileModal } from './EditProfileModal';
import { SettingsModal } from './SettingsModal';
import logoImg from '../images/agro.jpeg';

const ADMIN_EMAILS = ['mayknaua@gmail.com', 'carolinaneiva02@gmail.com'];

export const Header = () => {
  const { user, logout, darkMode, toggleDarkMode, updateProfile } = useAuth();
  const { cart } = useProducts();
  const { getUnreadCount } = useMessaging();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadCount = user ? getUnreadCount(user.id) : 0;

  return (
    <header className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 shadow-sm sticky top-0 z-50 transition-colors duration-250">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Brand logo & title */}
        <Link to="/" className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5">
          <img src={logoImg} alt="GRAOx Logo" className="w-9 h-9 rounded-lg object-cover shadow-sm border border-emerald-500/20" />
          <span className="tracking-tight font-extrabold text-zinc-900 dark:text-zinc-50">GRAO<span className="text-emerald-500">x</span></span>
        </Link>

        {/* Navigation links (Desktop) */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5 font-medium transition"
          >
            <Home size={18} /> Loja
          </Link>
          {user?.userType === 'buyer' && (
            <Link
              to="/my-orders"
              className="text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1.5 font-medium transition"
            >
              <FileText size={18} /> Meus Pedidos
            </Link>
          )}
          {user?.userType === 'seller' && (
            <Link
              to="/seller/dashboard"
              className="text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition"
            >
              Dashboard
            </Link>
          )}
          {ADMIN_EMAILS.includes(user?.email) && (
            <Link
              to="/admin"
              className="text-red-650 hover:text-red-705 dark:text-red-400 dark:hover:text-red-300 font-bold flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 transition"
            >
              <ShieldAlert size={16} />
              Painel Admin
            </Link>
          )}
        </nav>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          
          {/* Messages (Desktop only) */}
          {user && (
            <Link
              to="/messages"
              className="hidden md:inline-flex relative p-2 text-zinc-600 dark:text-zinc-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
              title="Mensagens"
            >
              <MessageCircle size={24} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}

          {/* Cart (Desktop & Mobile) */}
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

          {/* Settings Gear (Desktop only) */}
          <button
            onClick={() => setShowSettingsModal(true)}
            className="hidden md:inline-flex p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition"
            title="Configurações"
          >
            <Settings size={20} />
          </button>

          {/* Dark Mode Toggle (Desktop only) */}
          <button
            onClick={toggleDarkMode}
            className="hidden md:inline-flex p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-yellow-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition duration-200"
            title={darkMode ? 'Ativar Modo Claro' : 'Ativar Modo Escuro'}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* User profile section (Desktop) */}
          {user && (
            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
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
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop'; }}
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
                className="p-2 text-zinc-500 hover:text-red-650 dark:text-zinc-400 dark:hover:text-red-400 transition"
                title="Sair da Conta"
              >
                <LogOut size={20} />
              </button>
            </div>
          )}

          {/* Hamburger button (Mobile) */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 md:hidden transition-colors"
            title="Menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Modals */}
          <EditProfileModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            onSave={updateProfile}
          />
          <SettingsModal
            isOpen={showSettingsModal}
            onClose={() => setShowSettingsModal(false)}
          />
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/45 backdrop-blur-sm z-[98] md:hidden animate-fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Panel */}
      <div className={`fixed top-0 right-0 h-full w-[280px] bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-850 z-[99] shadow-2xl p-6 md:hidden flex flex-col justify-between transition-transform duration-300 ease-out ${
        isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
      }`}>
        <div className="space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-zinc-150 dark:border-zinc-800">
            <span className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              Navegação
            </span>
            <button 
              onClick={() => setIsMobileMenuOpen(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex flex-col gap-3">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-bold flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-850 transition"
            >
              <Home size={20} />
              Loja
            </Link>
            
            {user?.userType === 'buyer' && (
              <Link
                to="/my-orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-bold flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-850 transition"
              >
                <FileText size={20} />
                Meus Pedidos
              </Link>
            )}

            {user?.userType === 'seller' && (
              <Link
                to="/seller/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-bold flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-850 transition"
              >
                <LayoutDashboard size={20} />
                Dashboard Vendedor
              </Link>
            )}
            
            {user && (
              <Link
                to="/messages"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-bold flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-850 transition"
              >
                <div className="relative">
                  <MessageCircle size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[8px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                      {unreadCount}
                    </span>
                  )}
                </div>
                Mensagens
              </Link>
            )}

            {/* Settings trigger inside drawer */}
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setShowSettingsModal(true);
              }}
              className="w-full text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-bold flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-850 transition text-left"
            >
              <Settings size={20} />
              Configurações
            </button>

            {/* Dark Mode toggle inside drawer */}
            <button
              onClick={toggleDarkMode}
              className="w-full text-zinc-700 dark:text-zinc-300 hover:text-emerald-500 font-bold flex items-center justify-between py-2 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-850 transition"
            >
              <span className="flex items-center gap-3">
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                <span>Tema: {darkMode ? 'Claro' : 'Escuro'}</span>
              </span>
            </button>

            {ADMIN_EMAILS.includes(user?.email) && (
              <Link
                to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-red-650 hover:text-red-750 dark:text-red-400 font-bold flex items-center gap-3 py-2 px-3 rounded-lg bg-red-50 dark:bg-red-950/20 hover:bg-red-100/50 dark:hover:bg-red-950/30 border border-red-200/50 dark:border-red-900/30 transition"
              >
                <ShieldAlert size={20} />
                Painel Admin
              </Link>
            )}
          </nav>
        </div>

        {/* Drawer footer details */}
        {user && (
          <div className="border-t border-zinc-150 dark:border-zinc-800 pt-6">
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setShowEditModal(true);
                }}
                className="relative w-11 h-11 rounded-full border-2 border-emerald-500 overflow-hidden shrink-0"
              >
                {user.profileImage ? (
                  <img src={user.profileImage} alt={user.name || user.email} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-emerald-500 flex items-center justify-center text-white font-bold text-sm">
                    {(user.name || user.email)?.charAt(0).toUpperCase()}
                  </div>
                )}
              </button>
              <div className="min-w-0">
                <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 truncate">{user.name || user.email}</p>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">
                  {user.userType === 'seller' ? 'Vendedor' : 'Cliente'}
                </p>
              </div>
            </div>
            
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                logout();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-zinc-100 hover:bg-red-50 hover:text-red-650 dark:bg-zinc-800 dark:hover:bg-red-950/30 dark:hover:text-red-400 text-zinc-700 dark:text-zinc-300 font-bold rounded-xl transition"
            >
              <LogOut size={18} />
              Sair da Conta
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
