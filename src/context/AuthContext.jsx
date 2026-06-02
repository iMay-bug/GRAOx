import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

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
              const syncedUser = {
                id: data.id,
                email: data.email,
                name: data.name,
                phone: data.phone,
                bio: data.bio,
                profileImage: data.profile_image,
                userType: data.user_type,
                createdAt: data.created_at,
              };
              setUser(syncedUser);
              localStorage.setItem('user', JSON.stringify(syncedUser));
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

  // Login or Register (Combined Flow)
  const login = async (email, password, userType) => {
    try {
      if (!supabase) throw new Error('Supabase client not initialized');

      // 1. Search for user in database
      const { data: dbUser, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .maybeSingle();

      if (error) throw error;

      if (dbUser) {
        // 2. User exists: verify password
        if (dbUser.password !== password) {
          throw new Error('Senha incorreta. Verifique suas credenciais!');
        }
        
        // Log in
        const userData = {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          phone: dbUser.phone,
          bio: dbUser.bio,
          profileImage: dbUser.profile_image,
          userType: dbUser.user_type, // Maintain the role registered in DB
          createdAt: dbUser.created_at,
        };
        
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return userData;
      } else {
        // 3. User does not exist: Register them automatically!
        const newId = Math.random().toString(36).substr(2, 9);
        const newUserEntry = {
          id: newId,
          email: email.trim().toLowerCase(),
          password: password,
          name: email.split('@')[0],
          phone: '',
          bio: 'Olá! Sou novo no AGROx.',
          profile_image: userType === 'seller' 
            ? `https://images.unsplash.com/photo-${['1507003211169-0a1dd7228f2d', '1494790108377-be9c29b29330', '1500648767791-00dcc994a43e'][Math.floor(Math.random() * 3)]}?w=200&h=200&fit=crop`
            : null,
          user_type: userType,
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
          createdAt: registeredUser.created_at,
        };

        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        return userData;
      }
    } catch (err) {
      console.warn('Supabase DB Login failed, falling back to LocalStorage:', err.message);
      
      // FALLBACK TO LOCALSTORAGE
      const localUsersKey = 'all_registered_users';
      const localUsers = JSON.parse(localStorage.getItem(localUsersKey) || '[]');
      const existingLocalUser = localUsers.find(u => u.email === email.trim().toLowerCase());
      
      if (existingLocalUser) {
        if (existingLocalUser.password !== password) {
          throw new Error('Senha incorreta (Local).');
        }
        setUser(existingLocalUser);
        localStorage.setItem('user', JSON.stringify(existingLocalUser));
        return existingLocalUser;
      } else {
        // Register locally
        const localId = Math.random().toString(36).substr(2, 9);
        const newLocalUser = {
          id: localId,
          email: email.trim().toLowerCase(),
          password: password,
          name: email.split('@')[0],
          phone: '',
          bio: 'Olá! Sou novo no AGROx (Local).',
          profileImage: null,
          userType,
          createdAt: new Date(),
        };
        localUsers.push(newLocalUser);
        localStorage.setItem(localUsersKey, JSON.stringify(localUsers));
        
        setUser(newLocalUser);
        localStorage.setItem('user', JSON.stringify(newLocalUser));
        return newLocalUser;
      }
    }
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

    const updatedUser = {
      ...user,
      name: profileData.name,
      phone: profileData.phone,
      bio: profileData.bio,
      profileImage: profileData.profileImage !== undefined ? profileData.profileImage : user.profileImage,
    };

    try {
      if (supabase) {
        // Update user in Supabase
        const { error } = await supabase
          .from('users')
          .update({
            name: profileData.name,
            phone: profileData.phone,
            bio: profileData.bio,
            profile_image: profileData.profileImage !== undefined ? profileData.profileImage : user.profileImage,
            updated_at: new Date(),
          })
          .eq('id', user.id);

        if (error) throw error;
      }
    } catch (err) {
      console.warn('Failed to update profile in Supabase, updated locally:', err);
      // Sync local users list fallback
      const localUsersKey = 'all_registered_users';
      const localUsers = JSON.parse(localStorage.getItem(localUsersKey) || '[]');
      const userIndex = localUsers.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        localUsers[userIndex] = { ...localUsers[userIndex], ...updatedUser };
        localStorage.setItem(localUsersKey, JSON.stringify(localUsers));
      }
    }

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
        logout,
        darkMode,
        toggleDarkMode,
        updateProfile,
        loading,
        adminSession,
        impersonateUser,
        stopImpersonating,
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
