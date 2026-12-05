import React, { useState } from 'react';
import { ArrowRight, KeyRound, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import type { User } from 'firebase/auth';
import { ADMIN_ALIAS_EMAIL, ADMIN_EMAIL, ADMIN_USERNAME, type AppView } from '../types';

interface AuthPortalPageProps {
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => Promise<void>;
  onAdminIdSignIn: (identifier: string, password: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: AppView) => void;
}

export function AuthPortalPage({
  user,
  isAdmin,
  onSignIn,
  onAdminIdSignIn,
  onSignOut,
  onNavigate,
}: AuthPortalPageProps) {
  const [loadingRole, setLoadingRole] = useState<'user' | 'admin' | 'adminId' | null>(null);
  const [adminUserId, setAdminUserId] = useState(ADMIN_USERNAME);
  const [adminPassword, setAdminPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async (role: 'user' | 'admin') => {
    setErrorMsg(null);
    setLoadingRole(role);
    try {
      await onSignIn();
      if (role === 'admin') {
        onNavigate('admin');
      } else {
        onNavigate('bookings');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please try again.'
      );
    } finally {
      setLoadingRole(null);
    }
  };

  const handleAdminCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!adminUserId.trim() || !adminPassword) {
      setErrorMsg('Please enter both Admin User ID and Password.');
      return;
    }
    setLoadingRole('adminId');
    try {
      await onAdminIdSignIn(adminUserId, adminPassword);
      setAdminPassword('');
      onNavigate('admin');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Invalid Admin User ID or Password. Ensure Email/Password auth is enabled in Firebase Console.'
      );
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <section className="w-full min-h-[78vh] bg-[#FAFAFA] py-16 lg:py-24">
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-medium tracking-wider text-[#115E46] mb-3">
            Account Access · Firebase Authentication
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#121614] tracking-tight">
            Traveler &amp; Admin Sign In
          </h1>
          <p className="mt-4 text-base text-[#525C57] leading-relaxed">
            Choose your portal below using secure Google Sign-In. Travelers can book and track Group Tours &amp; Stranger Trips; authorized admins can update schedules and confirm reservations.
          </p>
        </div>

        {errorMsg && (
          <div className="mb-8 p-4 bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#9F2A2A]">
            {errorMsg}
          </div>
        )}

        {user && (
          <div className="mb-10 p-6 sm:p-8 bg-white border border-[#E2E5E2] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-[#115E46] mb-1">
                Signed In · {isAdmin ? 'Authorized Admin Account' : 'Traveler Account'}
              </p>
              <p className="font-serif text-2xl font-semibold text-[#121614]">
                {user.displayName || 'Traveler'}
              </p>
              <p className="text-sm font-mono text-[#525C57] mt-1">{user.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate(isAdmin ? 'admin' : 'bookings')}
                className="px-5 py-2.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors inline-flex items-center gap-2"
              >
                <span>{isAdmin ? 'Open Admin Console' : 'Go to My Bookings'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="px-5 py-2.5 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1] transition-colors inline-flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        {/* Dual Track Login Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Traveler Login Card */}
          <div className="bg-white border border-[#E2E5E2] p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <UserCheck className="w-7 h-7 text-[#115E46] mb-5" strokeWidth={1.6} />
              <p className="text-xs font-medium text-[#115E46] mb-2">User Portal</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#121614] mb-4">
                Traveler Login
              </h2>
              <p className="text-sm text-[#525C57] leading-relaxed mb-6">
                Sign in with your Google account to reserve seats on upcoming Group Tours and Stranger Trips, save your WhatsApp and Instagram coordination profile, and check real-time confirmation status.
              </p>
              <ul className="space-y-2.5 text-xs text-[#3C4540] border-t border-[#ECEEED] pt-5 mb-8">
                <li>01. Reserve seats on live Kerala &amp; pan-India departures</li>
                <li>02. Track Pending Confirmation and Confirmed itineraries</li>
                <li>03. Save contact preferences for faster future bookings</li>
              </ul>
            </div>

            <button
              type="button"
              disabled={loadingRole !== null}
              onClick={() => handleLogin('user')}
              className="w-full py-3.5 px-6 text-xs font-semibold tracking-wide bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <span>
                {loadingRole === 'user'
                  ? 'Signing In...'
                  : user
                  ? 'Switch / Continue as Traveler'
                  : 'Sign In as Traveler with Google'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Admin Login Card */}
          <div className="bg-[#0D1110] text-[#F5F5F2] border border-[#222A27] p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <ShieldCheck className="w-7 h-7 text-[#D8C298] mb-5" strokeWidth={1.6} />
              <p className="text-xs font-medium text-[#D8C298] mb-2">Operations Portal</p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white mb-4">
                Admin Login
              </h2>
              <p className="text-sm text-white/75 leading-relaxed mb-5">
                Restricted management portal for Solvya LLP operations. Sign in with Admin User ID (
                <span className="font-mono text-[#D8C298]">{ADMIN_USERNAME}</span>, linked to{' '}
                <span className="font-mono text-white/80">{ADMIN_ALIAS_EMAIL}</span>) or verified Google admin{' '}
                <span className="font-mono text-[#D8C298]">{ADMIN_EMAIL}</span>.
              </p>

              <form onSubmit={handleAdminCredentialSubmit} className="space-y-3 mb-6">
                <div>
                  <label
                    htmlFor="portal-admin-id"
                    className="block text-[11px] font-medium text-white/75 mb-1"
                  >
                    Admin User ID
                  </label>
                  <input
                    id="portal-admin-id"
                    type="text"
                    autoComplete="username"
                    value={adminUserId}
                    onChange={(e) => setAdminUserId(e.target.value)}
                    placeholder={ADMIN_USERNAME}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#161B19] border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[#D8C298]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="portal-admin-password"
                    className="block text-[11px] font-medium text-white/75 mb-1"
                  >
                    Password
                  </label>
                  <input
                    id="portal-admin-password"
                    type="password"
                    autoComplete="current-password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#161B19] border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[#D8C298]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loadingRole !== null}
                  className="w-full py-3 px-6 text-xs font-semibold tracking-wide bg-[#B8965A] text-[#0D1110] hover:bg-[#CCA96A] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>
                    {loadingRole === 'adminId' ? 'Signing In...' : 'Sign In with Admin User ID'}
                  </span>
                </button>
              </form>
            </div>

            <div className="pt-4 border-t border-white/15">
              <button
                type="button"
                disabled={loadingRole !== null}
                onClick={() => handleLogin('admin')}
                className="w-full py-3 px-6 text-xs font-semibold tracking-wide border border-white/25 text-white hover:bg-white/10 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <span>
                  {loadingRole === 'admin'
                    ? 'Verifying Admin Account...'
                    : isAdmin
                    ? 'Open Admin Command Center'
                    : 'Sign In as Admin with Google'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
