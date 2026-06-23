import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, resolveStorageImageUrl } from '../lib/supabase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [adminSession, setAdminSession] = useState(() => {
    const saved = localStorage.getItem('admin_session');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const [temp2FACodes, setTemp2FACodes] = useState({});

  // Dark Mode
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load user session on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          
          // Try to sync with Supabase database to get latest data
          if (supabase) {
            const { data, error } = await supabase
              .from('users')
              .select('*')
              .eq('id', parsedUser.id)
              .maybeSingle();
              
            if (data && !error) {
              const resolvedProfileImage = await resolveStorageImageUrl(data.profile_image);
              const syncedUser = {
                id: data.id,
                email: data.email,
                name: data.name,
                phone: data.phone,
                bio: data.bio,
                profileImage: resolvedProfileImage,
                userType: data.user_type,
                pixKey: data.pix_key,
                createdAt: data.created_at,
              };
              setUser(syncedUser);
              localStorage.setItem('user', JSON.stringify(syncedUser));
              setLoading(false);
              return;
            } else if (!data && !error) {
              console.warn('Sessão expirada. Usuário não encontrado no banco de dados.');
              localStorage.removeItem('user');
              setUser(null);
              setLoading(false);
              return;
            }
          }
          
          setUser(parsedUser);
        }
      } catch (err) {
        console.error('Error syncing auth session on load:', err);
      } finally {
        setLoading(false);
      }
    };
    
    initAuth();
  }, []);

  // --- SEPARATED LOGIN FLOW (SUPABASE ONLY) ---
  const login = async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();
    
    if (!supabase) throw new Error('Supabase client not initialized');

    // 1. Search for user in database
    const { data: dbUser, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (error) throw error;
    if (!dbUser) throw new Error('Usuário não encontrado.');

    // 2. User exists: verify password
    if (dbUser.password !== password) {
      throw new Error('Senha incorreta. Verifique suas credenciais!');
    }

    const resolvedProfileImage = await resolveStorageImageUrl(dbUser.profile_image);
    const userData = {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      phone: dbUser.phone,
      bio: dbUser.bio,
      profileImage: resolvedProfileImage,
      userType: dbUser.user_type,
      twoFactorEnabled: dbUser.two_factor_enabled || false,
      pixKey: dbUser.pix_key,
      createdAt: dbUser.created_at,
    };

    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    return userData;
  };

  // --- SEPARATED SIGN UP FLOW (SUPABASE ONLY) ---
  const signUp = async (email, password, name, userType) => {
    const cleanEmail = email.trim().toLowerCase();
    
    if (!supabase) throw new Error('Supabase client not initialized');

    // 1. Check if user already exists in DB
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (checkError) throw checkError;
    if (existingUser) {
      throw new Error('Este e-mail já está cadastrado. Faça login para continuar.');
    }

    // 2. Insert into DB
    const newId = Math.random().toString(36).substr(2, 9);
    const newUserEntry = {
      id: newId,
      email: cleanEmail,
      password: password,
      name: name.trim() || cleanEmail.split('@')[0],
      phone: '',
      bio: 'Olá! Sou novo no AGRO Vendas.',
      profile_image: null,
      user_type: userType,
      two_factor_enabled: false,
    };

    const { data: registeredUser, error: insertError } = await supabase
      .from('users')
      .insert([newUserEntry])
      .select()
      .single();

    if (insertError) throw insertError;

    const userData = {
      id: registeredUser.id,
      email: registeredUser.email,
      name: registeredUser.name,
      phone: registeredUser.phone,
      bio: registeredUser.bio,
      profileImage: registeredUser.profile_image,
      userType: registeredUser.user_type,
      twoFactorEnabled: false,
      pixKey: registeredUser.pix_key,
      createdAt: registeredUser.created_at,
    };

    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    return userData;
  };

  // --- PASSWORD RECOVERY FLOW ---
  const requestPasswordRecovery = async (email) => {
    const cleanEmail = email.trim().toLowerCase();
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 mins

    if (!supabase) throw new Error('Supabase client not initialized');

    // Check if user exists in DB
    const { data: dbUser, error } = await supabase
      .from('users')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (error) throw error;
    if (!dbUser) throw new Error('E-mail não cadastrado na plataforma.');

    // Update database with recovery token
    const { error: updateError } = await supabase
      .from('users')
      .update({
        recovery_token: code,
        recovery_expires: expires.toISOString()
      })
      .eq('email', cleanEmail);

    if (updateError) throw updateError;

    // Dispatch event to show notification
    window.dispatchEvent(new CustomEvent('agro_simulated_email', {
      detail: { type: 'recovery', email: cleanEmail, code }
    }));

    return true;
  };

  const resetPasswordWithToken = async (email, token, newPassword) => {
    const cleanEmail = email.trim().toLowerCase();
    
    if (!supabase) throw new Error('Supabase client not initialized');

    // Check user and token
    const { data: dbUser, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (error) throw error;
    if (!dbUser) throw new Error('Usuário não encontrado.');

    if (dbUser.recovery_token !== token) {
      throw new Error('Código de recuperação incorreto.');
    }

    const expiry = new Date(dbUser.recovery_expires);
    if (expiry < new Date()) {
      throw new Error('Este código expirou. Solicite um novo código.');
    }

    // Update password in Supabase
    const { error: updateError } = await supabase
      .from('users')
      .update({
        password: newPassword,
        recovery_token: null,
        recovery_expires: null
      })
      .eq('email', cleanEmail);

    if (updateError) throw updateError;
    return true;
  };

  // --- 2FA VERIFICATION ---
  const verify2FACode = async (email, code) => {
    const cleanEmail = email.trim().toLowerCase();
    const session = temp2FACodes[cleanEmail];

    if (!session) {
      throw new Error('Sessão expirada. Tente fazer login novamente.');
    }

    if (session.code !== code.trim()) {
      throw new Error('Código de verificação 2FA incorreto.');
    }

    // Auth Successful! Log user in
    const userData = session.userData;
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));

    // Clear session
    setTemp2FACodes(prev => {
      const copy = { ...prev };
      delete copy[cleanEmail];
      return copy;
    });

    return userData;
  };

  // --- TOGGLE 2FA SETTING ---
  const toggle2FA = async (userId, enable) => {
    if (!user) return;

    if (!supabase) throw new Error('Supabase client not initialized');

    const { error } = await supabase
      .from('users')
      .update({ two_factor_enabled: enable })
      .eq('id', userId);

    if (error) throw error;

    // Update active context user
    const updatedUser = { ...user, twoFactorEnabled: enable };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    setUser(null);
    setAdminSession(null);
    localStorage.removeItem('user');
    localStorage.removeItem('admin_session');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const updateProfile = async (profileData) => {
    if (!user) return;

    if (!supabase) throw new Error('Supabase client not initialized');

    const updatedUser = {
      ...user,
      name: profileData.name,
      phone: profileData.phone,
      bio: profileData.bio,
      profileImage: profileData.profileImage !== undefined ? profileData.profileImage : user.profileImage,
      pixKey: profileData.pixKey !== undefined ? profileData.pixKey : user.pixKey,
    };

    // Update user in Supabase
    const { error } = await supabase
      .from('users')
      .update({
        name: profileData.name,
        phone: profileData.phone,
        bio: profileData.bio,
        profile_image: profileData.profileImage !== undefined ? profileData.profileImage : user.profileImage,
        pix_key: profileData.pixKey !== undefined ? profileData.pixKey : user.pixKey,
        updated_at: new Date(),
      })
      .eq('id', user.id);

    if (error) throw error;

    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // --- IMPERSONATION (VIRAR USUÁRIO) ---
  const impersonateUser = (targetUser) => {
    if (!user) return;
    
    // Save current user as the administrator session
    const adminSessData = { ...user };
    setAdminSession(adminSessData);
    localStorage.setItem('admin_session', JSON.stringify(adminSessData));
    
    // Set target user as the active user
    const impersonatedData = {
      id: targetUser.id,
      email: targetUser.email,
      name: targetUser.name,
      phone: targetUser.phone,
      bio: targetUser.bio,
      profileImage: targetUser.profileImage || targetUser.profile_image,
      userType: targetUser.userType || targetUser.user_type,
      pixKey: targetUser.pixKey || targetUser.pix_key,
      createdAt: targetUser.createdAt || targetUser.created_at,
    };
    
    setUser(impersonatedData);
    localStorage.setItem('user', JSON.stringify(impersonatedData));
  };

  const stopImpersonating = () => {
    if (!adminSession) return;
    
    // Restore admin session
    setUser(adminSession);
    localStorage.setItem('user', JSON.stringify(adminSession));
    
    // Clear admin session
    setAdminSession(null);
    localStorage.removeItem('admin_session');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        login,
        signUp,
        logout,
        darkMode,
        toggleDarkMode,
        updateProfile,
        loading,
        adminSession,
        impersonateUser,
        stopImpersonating,
        requestPasswordRecovery,
        resetPasswordWithToken,
        verify2FACode,
        toggle2FA
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
