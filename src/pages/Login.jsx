import React, { useState, useRef } from 'react';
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
  Loader2,
  ShieldCheck,
  KeyRound,
  CheckCircle2
} from 'lucide-react';

const ADMIN_EMAILS = ['mayknaua@gmail.com', 'carolinaneiva02@gmail.com'];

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
  const [success, setSuccess] = useState('');

  // 2FA states
  const [is2FAChallenge, setIs2FAChallenge] = useState(false);
  const [twoFactorEmail, setTwoFactorEmail] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState(['', '', '', '', '', '']);
  const digitRefs = useRef([]);

  // Recovery states
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState(1); // 1: request, 2: reset
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryTokenInput, setRecoveryTokenInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  const { login, signUp, requestPasswordRecovery, resetPasswordWithToken, verify2FACode } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleLoginRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.email || !formData.password) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    if (!isLogin && !formData.name) {
      setError('Por favor, insira o seu nome.');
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
      
      if (isLogin) {
        // --- LOGIN FLOW ---
        const result = await login(formData.email, formData.password);
        
        if (result && result.twoFactorRequired) {
          // Redirect to 2FA screen
          setTwoFactorEmail(result.email);
          setIs2FAChallenge(true);
          setTwoFactorCode(['', '', '', '', '', '']);
          setIsLoading(false);
          return;
        }

        // Standard direct redirect
        redirectUser(result);
      } else {
        // --- SIGN UP FLOW ---
        const registeredUser = await signUp(
          formData.email,
          formData.password,
          formData.name,
          userType
        );
        
        setSuccess('Conta criada com sucesso!');
        setTimeout(() => {
          redirectUser(registeredUser);
        }, 1500);
      }
    } catch (err) {
      setError(err.message || 'Ocorreu um erro ao processar sua solicitação.');
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FASubmit = async (e) => {
    e.preventDefault();
    setError('');
    const fullCode = twoFactorCode.join('');
    
    if (fullCode.length < 6) {
      setError('Por favor, digite todos os 6 dígitos do código.');
      return;
    }

    try {
      setIsLoading(true);
      const verifiedUser = await verify2FACode(twoFactorEmail, fullCode);
      setSuccess('Código verificado com sucesso!');
      setTimeout(() => {
        redirectUser(verifiedUser);
      }, 1000);
    } catch (err) {
      setError(err.message || 'Código incorreto ou inválido.');
    } finally {
      setIsLoading(false);
    }
  };

  const handle2FAInputChange = (e, index) => {
    const val = e.target.value;
    if (isNaN(val)) return;

    const newCode = [...twoFactorCode];
    newCode[index] = val.substring(val.length - 1);
    setTwoFactorCode(newCode);

    // Auto-focus next input
    if (val && index < 5) {
      digitRefs.current[index + 1].focus();
    }
  };

  const handle2FAKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !twoFactorCode[index] && index > 0) {
      const newCode = [...twoFactorCode];
      newCode[index - 1] = '';
      setTwoFactorCode(newCode);
      digitRefs.current[index - 1].focus();
    }
  };

  const handleRequestRecovery = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!recoveryEmail) {
      setError('Por favor, insira o seu e-mail.');
      return;
    }

    try {
      setIsLoading(true);
      await requestPasswordRecovery(recoveryEmail);
      setSuccess('Código de redefinição enviado para o seu e-mail!');
      setTimeout(() => {
        setRecoveryStep(2);
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Ocorreu um erro ao solicitar recuperação.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!recoveryTokenInput || !newPasswordInput) {
      setError('Preencha o código e a nova senha.');
      return;
    }

    if (newPasswordInput.length < 6) {
      setError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    try {
      setIsLoading(true);
      await resetPasswordWithToken(recoveryEmail, recoveryTokenInput, newPasswordInput);
      setSuccess('Senha redefinida com sucesso! Você já pode entrar.');
      setTimeout(() => {
        setIsRecoveryMode(false);
        setRecoveryStep(1);
        setIsLogin(true);
        setFormData(prev => ({ ...prev, password: '' }));
        setError('');
        setSuccess('');
      }, 2000);
    } catch (err) {
      setError(err.message || 'Ocorreu um erro ao redefinir a senha.');
    } finally {
      setIsLoading(false);
    }
  };

  const redirectUser = (loggedUser) => {
    const role = loggedUser.userType || loggedUser.user_type;
    const email = loggedUser.email;
    
    if (ADMIN_EMAILS.includes(email)) {
      navigate('/admin');
    } else {
      navigate(role === 'seller' ? '/seller/dashboard' : '/');
    }
  };

  // --- RENDERING 2FA CHALLENGE ---
  if (is2FAChallenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4 transition-colors duration-250">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-8 max-w-md w-full animate-fade-in-up text-center">
          
          <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldCheck size={36} />
          </div>

          <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white mb-2">
            Verificação de 2 Fatores
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6">
            Insira o código de 6 dígitos enviado para <br />
            <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{twoFactorEmail}</strong>
          </p>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl mb-6 text-left animate-shake">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 px-4 py-3 rounded-xl mb-6 text-left">
              <CheckCircle2 size={20} className="shrink-0 text-emerald-500" />
              <p className="text-sm font-semibold">{success}</p>
            </div>
          )}

          <form onSubmit={handle2FASubmit} className="space-y-6">
            <div className="flex justify-between gap-2 max-w-xs mx-auto">
              {twoFactorCode.map((digit, i) => (
                <input
                  key={i}
                  id={`2fa-digit-${i}`}
                  ref={el => digitRefs.current[i] = el}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handle2FAInputChange(e, i)}
                  onKeyDown={(e) => handle2FAKeyDown(e, i)}
                  className="w-12 h-14 text-center text-xl font-bold border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950 dark:text-white transition-all bg-zinc-50 focus:bg-white"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center py-3.5 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed transition"
            >
              {isLoading ? (
                <Loader2 size={24} className="animate-spin" />
              ) : (
                'Confirmar Código'
              )}
            </button>
          </form>

          <button
            onClick={() => {
              setIs2FAChallenge(false);
              setError('');
            }}
            className="mt-6 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 text-sm font-medium transition"
          >
            Voltar para o Login
          </button>
        </div>
      </div>
    );
  }

  // --- RENDERING PASSWORD RECOVERY ---
  if (isRecoveryMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4 transition-colors duration-250">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-8 max-w-md w-full animate-fade-in-up">
          
          <button
            onClick={() => {
              setIsRecoveryMode(false);
              setRecoveryStep(1);
              setError('');
              setSuccess('');
            }}
            className="flex items-center text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 mb-8 font-medium transition"
          >
            <ArrowRight size={16} className="rotate-180 mr-2" />
            Voltar para o login
          </button>

          <div className="mb-8 text-center">
            <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
              <KeyRound size={28} />
            </div>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Recuperar Senha
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-1">
              {recoveryStep === 1 
                ? 'Insira seu e-mail para receber o código de verificação' 
                : 'Insira o código enviado e digite sua nova senha'}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl mb-6 animate-shake">
              <AlertCircle size={20} className="shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 px-4 py-3 rounded-xl mb-6">
              <CheckCircle2 size={20} className="shrink-0 text-emerald-500 mt-0.5" />
              <p className="text-sm font-semibold">{success}</p>
            </div>
          )}

          {recoveryStep === 1 ? (
            /* Recovery Step 1: Input Email */
            <form onSubmit={handleRequestRecovery} className="space-y-4">
              <div className="relative">
                <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="email"
                  placeholder="E-mail cadastrado"
                  value={recoveryEmail}
                  onChange={(e) => {
                    setRecoveryEmail(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full pl-11 pr-4 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center py-3.5 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30 text-white font-semibold rounded-xl shadow-lg transition disabled:opacity-75"
              >
                {isLoading ? <Loader2 size={24} className="animate-spin" /> : 'Enviar código por e-mail'}
              </button>
            </form>
          ) : (
            /* Recovery Step 2: Input Code & New Password */
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="relative">
                <ShieldCheck size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Código de 6 dígitos"
                  value={recoveryTokenInput}
                  onChange={(e) => {
                    setRecoveryTokenInput(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full pl-11 pr-4 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50"
                  required
                />
              </div>

              <div className="relative">
                <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Nova senha (min. 6 caracteres)"
                  value={newPasswordInput}
                  onChange={(e) => {
                    setNewPasswordInput(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full pl-11 pr-12 py-3.5 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:bg-zinc-950/50 dark:text-white transition-all bg-zinc-50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition"
                >
                  {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center py-3.5 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30 text-white font-semibold rounded-xl shadow-lg transition disabled:opacity-75"
              >
                {isLoading ? <Loader2 size={24} className="animate-spin" /> : 'Redefinir senha e logar'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // --- RENDERING PROFILE SELECTION SCREEN ---
  if (!userType) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4 transition-colors duration-250">
        <div className="text-center max-w-2xl w-full animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-black text-zinc-900 dark:text-white mb-4 tracking-tight">
            Bem-vindo ao GRAO<span className="text-emerald-500">x</span>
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
              <div className="text-5xl mb-6 transform group-hover:scale-110 transition-transform text-emerald-500 flex items-center justify-center"><svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M7 4V3m10 1v-1m4 6h-1m0 7h.01M5 11h1m12 7H5m16-4V8a2 2 0 00-2-2H7a2 2 0 00-2 2v11m16 0a2 2 0 01-2 2H7a2 2 0 01-2-2m16 0V8m0 11H3v4a2 2 0 002 2h14a2 2 0 002-2v-4z"/></svg></div>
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

  // --- RENDERING LOGIN / SIGN UP FORM ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4 transition-colors duration-250">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl p-8 max-w-md w-full animate-fade-in-up">
        
        <button
          onClick={() => {
            setUserType(null);
            setError('');
            setSuccess('');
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
            Acesso como <span className={userType === 'seller' ? 'text-indigo-500 font-semibold' : 'text-emerald-500 font-semibold'}>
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

        {success && (
          <div className="flex items-start gap-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 px-4 py-3 rounded-xl mb-6">
            <CheckCircle2 size={20} className="shrink-0 text-emerald-500 mt-0.5" />
            <p className="text-sm font-semibold">{success}</p>
          </div>
        )}

        <form onSubmit={handleLoginRegisterSubmit} className="space-y-4">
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
                required={!isLogin}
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
              required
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
              required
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
                required={!isLogin}
              />
            </div>
          )}

          {isLogin && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsRecoveryMode(true);
                  setRecoveryStep(1);
                  setRecoveryEmail(formData.email);
                  setError('');
                  setSuccess('');
                }}
                className={`text-xs font-semibold hover:underline ${
                  userType === 'seller' ? 'text-indigo-600 dark:text-indigo-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                Esqueci minha senha
              </button>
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
                setSuccess('');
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