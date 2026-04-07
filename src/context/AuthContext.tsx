
"use client"

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  useUser, 
  useFirestore, 
  useAuth as useFirebaseAuth,
  initiateEmailSignIn,
  initiateEmailSignUp
} from '@/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { User as AppUser, Role } from '@/lib/types';

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  isSynced: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: Role) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: firebaseUser, isUserLoading } = useUser();
  const db = useFirestore();
  const auth = useFirebaseAuth();
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isSynced, setIsSynced] = useState(false);

  useEffect(() => {
    async function syncUser() {
      if (firebaseUser) {
        setIsSynced(false);
        setIsAppLoading(true);
        
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userDoc = await getDoc(userRef);

          let currentUser: AppUser;

          if (userDoc.exists()) {
            currentUser = userDoc.data() as AppUser;
          } else {
            // Fallback for new registration synchronization
            let name = firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User';
            let role: Role = 'customer';
            
            if (typeof window !== 'undefined') {
              const pending = localStorage.getItem('pending_reg');
              if (pending) {
                try {
                  const data = JSON.parse(pending);
                  name = data.name;
                  role = data.role;
                  localStorage.removeItem('pending_reg');
                } catch (e) {
                  console.error("Error parsing pending registration", e);
                }
              }
            }

            currentUser = {
              id: firebaseUser.uid,
              name,
              email: firebaseUser.email || '',
              role,
              createdAt: new Date().toISOString()
            };

            // Use blocking setDoc here for initial registration
            await setDoc(userRef, currentUser, { merge: true });
          }

          // Administrative Sentinel Sync: CRITICAL for Security Rules
          // We use a setDoc with merge: true to ensure the sentinel exists on every sync for admins
          if (currentUser.role === 'admin') {
            const adminRef = doc(db, 'roles_admin', firebaseUser.uid);
            await setDoc(adminRef, { 
              uid: firebaseUser.uid, 
              syncedAt: new Date().toISOString() 
            }, { merge: true });
          }

          setAppUser(currentUser);
          setIsSynced(true);
        } catch (error) {
          console.error("Error syncing user data:", error);
        } finally {
          setIsAppLoading(false);
        }
      } else {
        setAppUser(null);
        setIsSynced(true);
        setIsAppLoading(false);
      }
    }

    if (!isUserLoading) {
      syncUser();
    }
  }, [firebaseUser, isUserLoading, db]);

  const login = async (email: string, password: string) => {
    await initiateEmailSignIn(auth, email, password);
  };

  const register = async (name: string, email: string, password: string, role: Role) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_reg', JSON.stringify({ name, role }));
    }
    await initiateEmailSignUp(auth, email, password);
  };

  const logout = () => {
    auth.signOut();
    setAppUser(null);
    setIsSynced(false);
  };

  const isAdmin = appUser?.role === 'admin';

  return (
    <AuthContext.Provider value={{ 
      user: appUser, 
      isLoading: isUserLoading || isAppLoading, 
      isAdmin, 
      isSynced,
      login,
      register,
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
