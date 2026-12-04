import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppView } from '../types';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  isAdmin: boolean;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'trips', label: 'Upcoming Trips' },
  { id: 'about', label: 'About Surya' },
  { id: 'contact', label: 'Contact' },
  { id: 'bookings', label: 'My Bookings' },
  { id: 'admin', label: 'Admin' },
];

export function Navbar({ activeView, onNavigate, user, isAdmin, onOpenAuth }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const firstName = user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAFAFA]/95 backdrop-blur-md border-b border-[#E2E5E2]">
      <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Clean single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#121614] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#115E46]"
        >
          Travel with Solvya
        </button>

        {/* Zone 2: Concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#115E46] ${
                  isActive
                    ? 'text-[#115E46]'
                    : 'text-[#4A534E] hover:text-[#121614]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#115E46]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => (user ? handleNavClick(isAdmin ? 'admin' : 'bookings') : onOpenAuth())}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold tracking-wide bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors whitespace-nowrap shrink-0 max-w-[180px] truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#115E46]"
          >
            {user ? `${firstName}` : 'Sign In'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#121614] hover:bg-[#F2F3F1] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden w-full bg-white border-b border-[#E2E5E2] px-5 py-4">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F2F3F1] text-[#115E46]'
                      : 'text-[#121614] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (user) {
                  handleNavClick(isAdmin ? 'admin' : 'bookings');
                } else {
                  onOpenAuth();
                }
              }}
              className="mt-2 w-full py-3 px-4 text-sm font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors"
            >
              {user ? `Signed in as ${firstName}` : 'User & Admin Sign In'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
