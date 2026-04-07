
'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/** 
 * Initiate anonymous sign-in (non-blocking). 
 * Errors are caught to prevent unhandled promise rejections.
 */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance).catch((error) => {
    // Auth errors are logged to the console for debugging in the dev overlay.
    console.error("Anonymous Sign-In Error:", error.code, error.message);
  });
}

/** 
 * Initiate email/password sign-up (non-blocking). 
 * Errors are caught to prevent unhandled promise rejections.
 */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  createUserWithEmailAndPassword(authInstance, email, password).catch((error) => {
    console.error("Sign-Up Error:", error.code, error.message);
  });
}

/** 
 * Initiate email/password sign-in (non-blocking). 
 * Errors are caught to prevent unhandled promise rejections.
 */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  signInWithEmailAndPassword(authInstance, email, password).catch((error) => {
    console.error("Sign-In Error:", error.code, error.message);
  });
}
