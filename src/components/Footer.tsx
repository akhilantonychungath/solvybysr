import { ExternalLink } from 'lucide-react';
import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const go = (view: AppView) => {
    onNavigate(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#0A0D0C] text-[#D8DDD9] border-t border-white/10">
      <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5 space-y-3">
            <p className="font-serif text-2xl font-semibold text-white">Travel with Solvya</p>
            <p className="text-sm text-white/65 leading-relaxed max-w-md">
              Curated Group Tours &amp; Stranger Trips operated by Solvya LLP, Kochi, Kerala. Founded and led by Surya Ravindran, Show Director &amp; Managing Director associated with Solvya LLP and Grand Regalia Productions.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-xs font-semibold text-white/45 mb-3">Navigation</p>
            <div className="flex flex-col items-start gap-2">
              <button type="button" onClick={() => go('home')} className="hover:text-white transition-colors">
                Home
              </button>
              <button type="button" onClick={() => go('trips')} className="hover:text-white transition-colors">
                Upcoming Group Tours &amp; Stranger Trips
              </button>
              <button type="button" onClick={() => go('about')} className="hover:text-white transition-colors">
                About Surya Ravindran
              </button>
              <button type="button" onClick={() => go('contact')} className="hover:text-white transition-colors">
                Contact &amp; Collaborations
              </button>
              <button type="button" onClick={() => go('bookings')} className="hover:text-white transition-colors">
                Traveler Bookings
              </button>
              <button type="button" onClick={() => go('admin')} className="hover:text-white transition-colors">
                Admin Console
              </button>
            </div>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-xs font-semibold text-white/45 mb-3">Official Instagram Channels</p>
            <div className="flex flex-col items-start gap-2.5">
              <a
                href="https://www.instagram.com/travel_with_solvya/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white/85 hover:text-[#D8C298] transition-colors"
              >
                <span>@travel_with_solvya</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/surya_ravindranofficial/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white/85 hover:text-[#D8C298] transition-colors"
              >
                <span>@surya_ravindranofficial</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <p className="text-xs text-white/50 pt-2">
                Solvya LLP · Grand Regalia Productions · Kerala, India
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/45">
          <p>© {new Date().getFullYear()} Travel with Solvya · Solvya LLP. All rights reserved.</p>
          <p>Kochi, Kerala</p>
        </div>
      </div>
    </footer>
  );
}
