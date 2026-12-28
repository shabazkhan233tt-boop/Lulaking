import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { PrimumLogoMark, PrimumWordmark } from './BrandMark';

type AuthMode = 'login' | 'register' | 'forgot';

interface AuthScreenProps {
  onAuthSuccess: (usernameOverride?: string) => Promise<void>;
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Use Continue with Google right now, or enable Email/Password in Firebase Console.';
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const resetMessages = () => {
    setError('');
    setInfoMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setLoading(true);
      try {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setInfoMsg('Password reset link sent! Check your email inbox.');
      } catch (err) {
        setError(mapFirebaseAuthError(err));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (username.trim().length < 2) {
        setError('Please enter a username (at least 2 characters).');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await onAuthSuccess();
      } else {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const cleanName = username.trim().slice(0, 40);
        await updateProfile(cred.user, { displayName: cleanName });
        await sendEmailVerification(cred.user).catch(() => {});
        await onAuthSuccess(cleanName);
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    resetMessages();
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      await onAuthSuccess();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full primum-login-beam flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-[28px] bg-[#0e0b16]/95 border border-[#2b2045] p-6 sm:p-8 shadow-[0_24px_80px_-20px_rgba(147,51,234,0.35)]">
        <div className="flex flex-col items-center text-center mb-6">
          <PrimumLogoMark size={78} className="mb-2" />
          <PrimumWordmark stacked size="lg" />
          <p className="mt-2.5 text-sm text-zinc-400">
            {mode === 'login'
              ? 'Login to Continue'
              : mode === 'register'
                ? 'Create Your Virtual Trading Account'
                : 'Reset Your Account Password'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-red-500/12 border border-red-500/35 px-4 py-3 text-xs text-red-200 leading-relaxed"
          >
            {error}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            className="mb-4 rounded-xl bg-emerald-500/12 border border-emerald-500/35 px-4 py-3 text-xs text-emerald-200 flex items-start gap-2 leading-relaxed"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose Username"
                autoComplete="username"
                className="w-full min-h-[48px] rounded-xl bg-[#151121] border border-[#2f2548] pl-11 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
                required
              />
            </div>
          )}

          <div className="relative">
            <Mail className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email Address"
              autoComplete="email"
              className="w-full min-h-[48px] rounded-xl bg-[#151121] border border-[#2f2548] pl-11 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
              required
            />
          </div>

          {mode !== 'forgot' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter Password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full min-h-[48px] rounded-xl bg-[#151121] border border-[#2f2548] pl-11 pr-12 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="min-w-[44px] min-h-[44px] absolute right-1 top-1/2 -translate-y-1/2 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          )}

          {mode === 'register' && (
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm Password"
                autoComplete="new-password"
                className="w-full min-h-[48px] rounded-xl bg-[#151121] border border-[#2f2548] pl-11 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500 transition-colors"
                required
              />
            </div>
          )}

          {mode === 'login' && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('forgot');
                }}
                className="text-xs font-medium text-purple-300 hover:text-purple-200 cursor-pointer py-1"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] rounded-xl primum-cta-glow text-white font-display font-semibold text-base tracking-wide transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            {loading
              ? 'Please wait…'
              : mode === 'login'
                ? 'Login'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="flex items-center gap-3 my-4">
              <div className="h-px flex-1 bg-[#28203d]" />
              <span className="text-[11px] text-zinc-500">or continue with</span>
              <div className="h-px flex-1 bg-[#28203d]" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full min-h-[48px] rounded-xl bg-[#171225] border border-[#32274f] hover:border-purple-500/60 text-white font-medium text-sm flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.2-1.4 3.6-5.5 3.6-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.8 3 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
                />
              </svg>
              Continue with Google
            </button>
          </>
        )}

        <div className="mt-5 text-center text-xs text-zinc-400">
          {mode === 'login' ? (
            <>
              Don&apos;t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('register');
                }}
                className="font-semibold text-purple-400 hover:text-purple-300 cursor-pointer"
              >
                Register
              </button>
            </>
          ) : mode === 'register' ? (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('login');
                }}
                className="font-semibold text-purple-400 hover:text-purple-300 cursor-pointer"
              >
                Login
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setMode('login');
              }}
              className="inline-flex items-center gap-1.5 font-semibold text-purple-400 hover:text-purple-300 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Login
            </button>
          )}
        </div>

        <div className="mt-6 pt-4 border-t border-[#221a35] flex items-center justify-center gap-2 text-[11px] text-zinc-500 text-center">
          <ShieldCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
          <span>100% Virtual Trading Education · No real money involved</span>
        </div>
      </div>
    </div>
  );
}
