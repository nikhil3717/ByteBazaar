
"use client"

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, Role } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  login: (email: string, role: Role) => void;
  register: (name: string, email: string, role: Role) => void;
  logout: () => void;
  isAdmin: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('byte_bazaar_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setIsLoading(false);
  }, []);

  const login = (email: string, role: Role) => {
    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: email.split('@')[0],
      email: email,
      role: role,
      createdAt: new Date().toISOString()
    };
    setUser(mockUser);
    localStorage.setItem('byte_bazaar_user', JSON.stringify(mockUser));
  };

  const register = (name: string, email: string, role: Role) => {
    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: name,
      email: email,
      role: role,
      createdAt: new Date().toISOString()
    };
    setUser(mockUser);
    localStorage.setItem('byte_bazaar_user', JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('byte_bazaar_user');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAdmin, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
