import React, { useState } from 'react';
import { sendEmailVerification } from 'firebase/auth';
import {
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Lock,
  LogOut,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { auth, sanitizeImageUrl } from '../lib/firebase';
import { UserProfile } from '../types/trading';
import { BRAND_ASSETS, formatINR } from '../data/seedData';
import { TraderAvatar } from './BrandMark';

interface ProfileScreenProps {
  profile: UserProfile;
  isAdmin: boolean;
  onSaveProfile: (username: string, displayName: string, photoURL: string) => Promise<void>;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export function ProfileScreen({
  profile,
  isAdmin,
  onSaveProfile,
  onOpenAdmin,
  onLogout,
}: ProfileScreenProps) {
  const [username, setUsername] = useState(profile.username);
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [photoURL, setPhotoURL] = useState(profile.photoURL || BRAND_ASSETS.defaultAvatar);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [section, setSection] = useState<'main' | 'settings' | 'help' | 'privacy'>('main');
  const [verifySent, setVerifySent] = useState(false);

  const emailVerified = Boolean(auth.currentUser?.emailVerified);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg('');
    setErrorMsg('');
    if (username.trim().length < 2) {
      setErrorMsg('Username must be at least 2 characters.');
      return;
    }
    const safeUrl = photoURL.trim() ? sanitizeImageUrl(photoURL.trim()) : BRAND_ASSETS.defaultAvatar;
    if (photoURL.trim() && !safeUrl) {
      setErrorMsg('Profile picture URL must start with https:// or use the default avatar.');
      return;
    }
    setSaving(true);
    try {
      await onSaveProfile(username.trim(), displayName.trim() || username.trim(), safeUrl);
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setVerifySent(true);
    } catch {
      setErrorMsg('Unable to send verification email right now. Please try again later.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Profile &amp; Settings
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Manage your account information, preferences, and privacy
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[42px] px-4 rounded-xl primum-cta-glow text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Shield className="w-4 h-4" />
            Admin Panel
          </button>
        )}
      </div>

      {/* Email verification reminder if not yet verified */}
      {!emailVerified && (
        <div className="rounded-2xl bg-amber-500/12 border border-amber-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-amber-100">
            <strong>Verify your email</strong> ({profile.email}) to unlock verified account status.
          </div>
          <button
            type="button"
            disabled={verifySent}
            onClick={handleResendVerification}
            className="min-h-[38px] px-4 rounded-xl bg-amber-500 text-[#181002] text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {verifySent ? 'Verification Sent' : 'Send Verification'}
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'main' as const, label: 'Edit Profile', icon: UserIcon },
          { id: 'settings' as const, label: 'Settings', icon: Settings },
          { id: 'help' as const, label: 'Help & Support', icon: HelpCircle },
          { id: 'privacy' as const, label: 'Privacy Policy', icon: Lock },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap inline-flex items-center gap-2 cursor-pointer transition-colors ${
                section === t.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-[#12101c] border border-[#261f3b] text-zinc-300 hover:border-purple-500/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {section === 'main' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 text-center flex flex-col items-center justify-center">
            <TraderAvatar src={photoURL} name={username || profile.username} size={92} />
            <h2 className="font-display text-xl font-bold text-white mt-4">{profile.username}</h2>
            <p className="text-xs text-zinc-400 mt-0.5">{profile.email}</p>
            <p className="text-xs text-purple-300 font-medium mt-2 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              {isAdmin ? 'Verified Administrator' : 'Virtual Trading Learner'}
            </p>
            <div className="w-full grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-[#221b35] text-left">
              <div>
                <p className="text-[11px] text-zinc-400">Virtual Cash</p>
                <p className="font-mono text-sm font-bold text-white tabular-nums mt-0.5">
                  {formatINR(profile.virtualBalance)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-400">Account Status</p>
                <p className="text-sm font-semibold text-emerald-400 capitalize mt-0.5">
                  {profile.status}
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSave}
            className="lg:col-span-7 rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-4"
          >
            <h3 className="font-display text-lg font-bold text-white">Account Information</h3>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="prof-username">
                Username
              </label>
              <input
                id="prof-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={40}
                className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="prof-display">
                Full Display Name
              </label>
              <input
                id="prof-display"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={60}
                className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5" htmlFor="prof-photo">
                Profile Picture URL (https://)
              </label>
              <input
                id="prof-photo"
                type="url"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[46px] rounded-xl bg-[#0c0a13] border border-[#2b2243] px-4 text-sm text-white focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={() => setPhotoURL(BRAND_ASSETS.defaultAvatar)}
                className="text-xs text-purple-400 hover:text-purple-300 mt-1.5 cursor-pointer"
              >
                Use default PRIMUM avatar
              </button>
            </div>

            {errorMsg && <p className="text-xs text-red-300">{errorMsg}</p>}
            {savedMsg && (
              <p className="text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] px-6 rounded-xl primum-cta-glow text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {section === 'settings' && (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] divide-y divide-[#221b35] overflow-hidden">
          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">Currency Display</p>
              <p className="text-xs text-zinc-400">Indian Rupee (₹) simulated formatting</p>
            </div>
            <span className="text-xs font-mono text-purple-300">INR (₹)</span>
          </div>
          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">Trading Mode</p>
              <p className="text-xs text-zinc-400">Strictly virtual education simulator</p>
            </div>
            <span className="text-xs font-semibold text-emerald-400">Simulated</span>
          </div>
          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-white">Theme</p>
              <p className="text-xs text-zinc-400">PRIMUM matte black with neon purple highlights</p>
            </div>
            <span className="text-xs text-zinc-300">Dark Matte</span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full p-5 flex items-center justify-between text-left hover:bg-red-500/10 transition-colors cursor-pointer"
          >
            <span className="text-sm font-semibold text-red-300 inline-flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Logout of PRIMUM TRADE
            </span>
            <ChevronRight className="w-4 h-4 text-red-400" />
          </button>
        </div>
      )}

      {section === 'help' && (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-white">Help &amp; Support</h2>
          <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
            <div className="p-4 rounded-2xl bg-[#0c0a13] border border-[#231b36]">
              <p className="font-semibold text-white">Is real money used anywhere?</p>
              <p className="text-xs text-zinc-400 mt-1">
                No. PRIMUM TRADE is strictly a virtual trading education app. Every balance, share, chart, and profit/loss figure is simulated for safe practice.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0a13] border border-[#231b36]">
              <p className="font-semibold text-white">How are buy and sell prices calculated?</p>
              <p className="text-xs text-zinc-400 mt-1">
                Orders execute immediately at the displayed simulated stock price, automatically updating your average purchase price, balance, and transaction history in Firebase Firestore.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#0c0a13] border border-[#231b36]">
              <p className="font-semibold text-white">How do I reset my password?</p>
              <p className="text-xs text-zinc-400 mt-1">
                Logout and tap &ldquo;Forgot Password?&rdquo; on the Login screen to receive a password reset link by email.
              </p>
            </div>
          </div>
        </div>
      )}

      {section === 'privacy' && (
        <div className="rounded-3xl bg-[#12101c] border border-[#261f3b] p-6 space-y-4 text-sm text-zinc-300 leading-relaxed">
          <h2 className="font-display text-lg font-bold text-white">Privacy Policy &amp; Safety Notice</h2>
          <p className="text-xs sm:text-sm text-zinc-400">
            Your email address and private wallet records are isolated inside your personal Firebase document and protected by strict Firestore Security Rules. Other users can only see public non-personal leaderboard stats (username, avatar, virtual return percentage, and trade count).
          </p>
          <p className="text-xs sm:text-sm text-zinc-400">
            PRIMUM TRADE never collects bank accounts, card numbers, brokerage credentials, or real-money deposits. Nothing inside this application constitutes financial or investment advice.
          </p>
        </div>
      )}
    </div>
  );
}
