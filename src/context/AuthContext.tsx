
"use client"

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useUser, useFirestore, useAuth as useFirebaseAuth } from '@/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import type { User as AppUser, Role } from '@/lib/types';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: firebaseUser, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useFirebaseAuth();
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [isAppLoading, setIsAppLoading] = useState(true);

  useEffect(() => {
    async function syncUser() {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          setAppUser(userDoc.data() as AppUser);
        } else {
          // Fallback if doc doesn't exist yet (should be created on register)
          const newUser: AppUser = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
            email: firebaseUser.email || '',
            role: 'customer',
            createdAt: new Date().toISOString()
          };
          setAppUser(newUser);
        }
      } else {
        setAppUser(null);
      }
      setIsAppLoading(false);
    }

    if (!isUserLoading) {
      syncUser();
    }
  }, [firebaseUser, isUserLoading, db]);

  const logout = () => {
    auth.signOut();
  };

  const isAdmin = appUser?.role === 'admin';

  return (
    <AuthContext.Provider value={{ 
      user: appUser, 
      isLoading: isUserLoading || isAppLoading, 
      isAdmin, 
      logout 
    }}>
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
