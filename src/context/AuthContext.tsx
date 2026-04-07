
"use client"

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  useUser, 
  useFirestore, 
  useAuth as useFirebaseAuth,
  initiateEmailSignIn,
  initiateEmailSignUp,
  setDocumentNonBlocking
} from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { User as AppUser, Role } from '@/lib/types';

interface AuthContextType {
  user: AppUser | null;
  isLoading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => void;
  register: (name: string, email: string, password: string, role: Role) => void;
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
          const userData = userDoc.data() as AppUser;
          setAppUser(userData);
          
          // Proactively ensure the admin sentinel document exists in the roles_admin collection
          // whenever an administrator logs in. This ensures authorization consistency
          // even if the sentinel was missing or failed to create during registration.
          if (userData.role === 'admin') {
            const adminRef = doc(db, 'roles_admin', firebaseUser.uid);
            setDocumentNonBlocking(adminRef, { uid: firebaseUser.uid }, { merge: true });
          }
        } else {
          // Check for pending registration data in local storage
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

          const newUser: AppUser = {
            id: firebaseUser.uid,
            name,
            email: firebaseUser.email || '',
            role,
            createdAt: new Date().toISOString()
          };

          // Create Firestore documents non-blocking
          setDocumentNonBlocking(userRef, newUser, { merge: true });
          
          if (role === 'admin') {
            const adminRef = doc(db, 'roles_admin', firebaseUser.uid);
            setDocumentNonBlocking(adminRef, { uid: firebaseUser.uid }, { merge: true });
          }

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

  const login = (email: string, password: string) => {
    initiateEmailSignIn(auth, email, password);
  };

  const register = (name: string, email: string, password: string, role: Role) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_reg', JSON.stringify({ name, role }));
    }
    initiateEmailSignUp(auth, email, password);
  };

  const logout = () => {
    auth.signOut();
  };

  const isAdmin = appUser?.role === 'admin';

  return (
    <AuthContext.Provider value={{ 
      user: appUser, 
      isLoading: isUserLoading || isAppLoading, 
      isAdmin, 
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
