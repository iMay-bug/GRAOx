import React, { useState, useEffect } from 'react';
import { Mail, Copy, Check, X } from 'lucide-react';

export const EmailSimulator = () => {
  const [notification, setNotification] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleEmailEvent = (e) => {
      const { type, email, code } = e.detail;
      setNotification({ type, email, code });
      setCopied(false);

      // Auto-dismiss after 30 seconds
      const timer = setTimeout(() => {
        setNotification(null);
      }, 30000);

      return () => clearTimeout(timer);
    };

    window.addEventListener('agro_simulated_email', handleEmailEvent);
    return () => {
      window.removeEventListener('agro_simulated_email', handleEmailEvent);
    };
  }, []);

  const handleCopy = () => {
    if (!notification) return;
    navigator.clipboard.writeText(notification.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!notification) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] max-w-sm w-full bg-gradient-to-r from-emerald-600/90 to-blue-600/90 dark:from-emerald-950/90 dark:to-zinc-900/90 backdrop-blur-md text-white border border-emerald-500/30 rounded-2xl shadow-2xl p-5 animate-fade-in-down transition-all duration-300">
      <div className="flex items-start gap-4">
        {/* Email Icon wrapper */}
        <div className="p-2.5 bg-white/10 dark:bg-emerald-500/10 text-emerald-300 dark:text-emerald-400 rounded-xl">
          <Mail size={24} className="animate-pulse" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs uppercase tracking-wider font-extrabold text-emerald-300 dark:text-emerald-400">
              📬 Simulador de E-mail
            </span>
            <button 
              onClick={() => setNotification(null)}
              className="text-white/60 hover:text-white transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          
          <h4 className="font-bold text-sm text-white mt-1">
            {notification.type === 'recovery' 
              ? 'Código de Recuperação de Senha' 
              : 'Código de Autenticação 2FA'}
          </h4>
          
          <p className="text-xs text-white/80 mt-1 truncate">
            Para: <span className="font-medium underline">{notification.email}</span>
          </p>

          <div className="mt-4 bg-black/20 dark:bg-black/30 rounded-xl p-3 flex items-center justify-between gap-3 border border-white/5">
            <span className="font-mono text-2xl font-black tracking-widest text-emerald-300 dark:text-emerald-400">
              {notification.code}
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 bg-white/10 hover:bg-white/20 active:scale-95 transition-all text-xs font-bold px-3 py-1.5 rounded-lg border border-white/5"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-emerald-400" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy size={14} />
                  Copiar
                </>
              )}
            </button>
          </div>

          <p className="text-[10px] text-white/65 mt-3 italic text-center">
            Este é um código simulado gerado localmente.
          </p>
        </div>
      </div>
    </div>
  );
};
