import React, { createContext, useContext, useEffect, useState } from 'react';

export type UserRole = 'admin' | 'user';

export interface UserSession {
  username: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: UserSession;
  isAdmin: boolean;
  login: (username: string, pass: string) => Promise<boolean>;
  logout: () => void;
}

const DEFAULT_USER: UserSession = {
  username: 'usuario',
  name: 'Visitante / Operador',
  role: 'user',
};

const AuthContext = createContext<AuthContextType>({
  user: DEFAULT_USER,
  isAdmin: false,
  login: async () => false,
  logout: () => {},
});

const AUTH_STORAGE_KEY = 'icj-alabanzas-auth';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return DEFAULT_USER;
  });

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } catch {
      // fallback
    }
  }, [user]);

  const login = async (username: string, pass: string): Promise<boolean> => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (
      (cleanUser === 'admin' && cleanPass === 'icjadmin2026') ||
      (cleanUser === 'admin' && cleanPass === 'admin123') ||
      (cleanUser === 'administrador' && cleanPass === 'icjadmin2026')
    ) {
      setUser({
        username: 'admin',
        name: 'Encargado Multimedia (Admin)',
        role: 'admin',
      });
      return true;
    }

    if (
      (cleanUser === 'usuario' && cleanPass === 'icj2026') ||
      (cleanUser === 'usuario' && cleanPass === '1234')
    ) {
      setUser(DEFAULT_USER);
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(DEFAULT_USER);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user.role === 'admin',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
