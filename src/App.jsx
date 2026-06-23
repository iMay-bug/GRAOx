import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProductProvider } from './context/ProductContext';
import { MessagingProvider } from './context/MessagingContext';
import { Header } from './components/Header';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Messages } from './pages/Messages';
import { SellerDashboard } from './pages/SellerDashboard';
import { AdminPanel } from './pages/AdminPanel';
import { MyOrders } from './pages/MyOrders';
import { Chatbot } from './components/Chatbot';
import { EmailSimulator } from './components/EmailSimulator';

function AppContent() {
  const { user, loading, adminSession, stopImpersonating } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-zinc-600 dark:text-zinc-400">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col transition-colors duration-250">
      {/* Impersonation Warning Banner */}
      {adminSession && (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-950 py-2.5 px-4 text-center font-bold text-sm flex items-center justify-center gap-3 sticky top-0 z-[100] shadow-lg">
          <span className="flex items-center gap-1.5">
            Modo de Impersonação: Você está navegando como <strong>{user?.name || user?.email}</strong> ({user?.userType === 'seller' ? 'Vendedor' : 'Cliente'})
          </span>
          <button
            onClick={stopImpersonating}
            className="bg-zinc-950 text-amber-400 hover:bg-zinc-900 transition px-3 py-1 rounded-lg text-xs font-bold shadow-md hover:scale-102 duration-200"
          >
            Voltar ao Admin
          </button>
        </div>
      )}

      {user && <Header />}
      
      <main className="flex-1">
        <Routes>
          <Route path="/login" element={<Login />} />
          
          {/* Buyer Routes */}
          <Route
            path="/"
            element={
              user ? (
                <Home />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/product/:id"
            element={
              <ProtectedRoute>
                <ProductDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute requiredUserType="buyer">
                <Cart />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute requiredUserType="buyer">
                <MyOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/seller/dashboard"
            element={
              <ProtectedRoute requiredUserType="seller">
                <SellerDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPanel />
              </ProtectedRoute>
            }
          />

          {/* Redirect unknown routes */}
          <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
        </Routes>
      </main>

      {/* Global Interactive GRAOx Chatbot */}
      <Chatbot />
      
      {/* Global Email Simulator Overlay */}
      <EmailSimulator />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProductProvider>
          <MessagingProvider>
            <AppContent />
          </MessagingProvider>
        </ProductProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
