import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowRight, 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  AlertCircle,
  Loader2
} from 'lucide-react';

export const Login = () => {
  const [userType, setUserType] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  });
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    if (!isLogin && formData.password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    try {
      setIsLoading(true);
      const loggedUser = await login(formData.email, formData.password, userType);
      
      // Check if it's the admin or a seller
      const role = loggedUser.userType || loggedUser.user_type;
      const email = loggedUser.email;
      
      if (email === 'mayknaua@gmail.com') {
        navigate('/admin');
      } else {
        navigate(role === 'seller' ? '/seller/dashboard' : '/');
      }
    } catch (err) {
      setError(err.message || 'Ocorreu um erro ao processar sua solicitação.');
    } finally {
      setIsLoading(false);
    }
  };

  // TELA DE SELEÇÃO DE PERFIL
  if (!userType) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4 transition-colors duration-250">
        <div className="text-center max-w-2xl w-full animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
            Bem-vindo ao AGRO<span className="text-emerald-500">x</span>
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-300 mb-12">
            Escolha seu tipo de acesso para continuar
          </p>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* Card Cliente */}
            <button
              onClick={() => setUserType('buyer')}
              className="group text-left bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-2 hover:border-emerald-500 dark:hover:border-emerald-500 w-full"
            >
              <div className="text-5xl mb-6 transform group-hover:scale-110 transition-transform">🛍️</div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Cliente</h2>
              <p className="text-zinc-600 dark:text-zinc-400 mb-8 h-12">
                Procure e compre produtos de qualidade diretamente dos produtores.
              </p>
              <div className="inline-flex items-center text-emerald-600 dark:text-emerald-400 font-semibold group-hover:gap-3 transition-all gap-2">
                Continuar como Cliente <ArrowRight size={20} />
              </div>
            </button>

            {/* Card Vendedor */}
            <button
              onClick={() => setUserType('seller')}
              className="group text-left bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-2 hover:border-indigo-500 dark:hover:border-indigo-500 w-full"
            >
              <div className="text-5xl mb-6 transform group-hover:scale-110 transition-transform">🏪</div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">Vendedor</h2>
              <p className="text-zinc-600 dark:text-zinc-400 mb-8 h-12">
                Expanda seus negócios e venda seus produtos para mais clientes.
              </p>
              <div className="inline-flex items-center text-indigo-600 dark:text-indigo-400 font-semibold group-hover:gap-3 transition-all gap-2">
                Continuar como Vendedor <ArrowRight size={20} />
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TELA DE LOGIN / CADASTRO
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4 transition-colors duration-250">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-8 max-w-md w-full animate-fade-in-up">
        
        <button
          onClick={() => {
            setUserType(null);
            setError('');
          }}
          className="flex items-center text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 mb-8 font-medium transition-colors"
        >
          <ArrowRight size={16} className="rotate-180 mr-2" />
          Voltar para seleção
        </button>

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-2">
            {isLogin ? 'Bem-vindo de volta' : 'Crie sua conta'}
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium text-sm">
            Acesso como <span className={userType === 'seller' ? 'text-indigo-500' : 'text-emerald-500 font-semibold'}>
              {userType === 'seller' ? 'Vendedor' : 'Cliente'}
            </span>
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl mb-6 animate-shake">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                name="name"
                placeholder="Nome completo"
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50 dark:focus:bg-zinc-850"
              />
            </div>
          )}

          <div className="relative">
            <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="email"
              name="email"
              placeholder="E-mail"
              value={formData.email}
              onChange={handleChange}
              className="w-full pl-11 pr-4 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50 dark:focus:bg-zinc-850"
            />
          </div>

          <div className="relative">
            <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Senha"
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-11 pr-12 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50 dark:focus:bg-zinc-850"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {!isLogin && (
            <div className="relative">
              <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirmar senha"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50 dark:focus:bg-zinc-850"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full flex items-center justify-center py-3.5 rounded-xl text-white font-semibold transition-all ${
              userType === 'seller' 
                ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30' 
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30'
            } shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed`}
          >
            {isLoading ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              isLogin ? 'Entrar na Plataforma' : 'Criar minha conta'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-zinc-650 dark:text-zinc-400 text-sm">
            {isLogin ? 'Ainda não possui uma conta? ' : 'Já faz parte da plataforma? '}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setFormData({ email: '', password: '', confirmPassword: '', name: '' });
              }}
              className={`font-semibold hover:underline ${
                userType === 'seller' ? 'text-indigo-600 dark:text-indigo-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {isLogin ? 'Cadastre-se' : 'Faça Login'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};