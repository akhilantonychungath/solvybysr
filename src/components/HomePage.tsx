import { ArrowRight, ExternalLink } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/starterTours';
import { SafeImage } from './SafeImage';
import { TourCatalogSection } from './TourCatalogSection';
import type { AppView, Tour } from '../types';

interface HomePageProps {
  tours: Tour[];
  loading: boolean;
  isAdmin: boolean;
  onSelectBook: (tour: Tour) => void;
  onNavigate: (view: AppView) => void;
}

export function HomePage({
  tours,
  loading,
  isAdmin,
  onSelectBook,
  onNavigate,
}: HomePageProps) {
  const openCount = tours.filter((t) => t.isPublished && t.status !== 'archived' && t.status !== 'sold_out').length;
  const strangerCount = tours.filter((t) => t.isPublished && t.category === 'stranger_trip' && t.status !== 'archived').length;

  return (
    <div className="w-full">
      {/* FULL-WIDTH EDITORIAL HERO BANNER */}
      <section className="relative w-full min-h-[78vh] lg:min-h-[84vh] bg-[#0D1110] flex items-end overflow-hidden">
        <SafeImage
          src={MEDIA_ASSETS.heroMunnar}
          alt="Travel with Solvya expedition across misty emerald Kerala tea ridges at sunrise"
          fallbackTitle="Travel with Solvya — Kerala Highlands"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1110]/90 via-[#0D1110]/45 to-[#0D1110]/25" />

        <div className="relative z-10 w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 pt-28 pb-16 lg:pb-24">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#D8C298] mb-4">
              @travel_with_solvya · Curated by Solvya LLP, Kerala
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.08] tracking-tight">
              Arrive as Strangers. Return with Stories Across India.
            </h1>
            <p className="mt-6 text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              Boutique Group Tours and women-friendly Stranger Trips crafted with production-grade hospitality — from misty Kerala highland campfires to high-altitude Himalayan road drives.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('upcoming-trips');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-7 py-3.5 text-sm font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
              >
                <span>Explore Upcoming Trips</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-6 py-3.5 text-sm font-medium text-white border border-white/35 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
              >
                Meet Founder Surya Ravindran
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH 4-COLUMN FACTS STRIP BELOW HERO */}
      <section className="w-full bg-[#161B19] text-[#F5F5F2] border-y border-white/10">
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          <div className="py-7 lg:py-8 lg:pr-8">
            <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-white">
              {openCount}
            </p>
            <p className="text-xs text-white/65 mt-1">Open Upcoming Departures</p>
          </div>
          <div className="py-7 lg:py-8 lg:px-8">
            <p className="font-mono text-2xl sm:text-3xl font-medium tabular-nums text-white">
              {strangerCount}
            </p>
            <p className="text-xs text-white/65 mt-1">Active Stranger Trip Editions</p>
          </div>
          <div className="py-7 lg:py-8 lg:px-8">
            <p className="font-serif text-xl sm:text-2xl font-medium text-white">
              Kochi, Kerala
            </p>
            <p className="text-xs text-white/65 mt-1">Primary Departure &amp; Operations Hub</p>
          </div>
          <div className="py-7 lg:py-8 lg:pl-8">
            <p className="font-serif text-xl sm:text-2xl font-medium text-[#D8C298]">
              Solvya LLP
            </p>
            <p className="text-xs text-white/65 mt-1">Founder-Led Travel &amp; Event Production</p>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH UPCOMING GROUP TOURS & STRANGER TRIPS CATALOG */}
      <TourCatalogSection
        tours={tours}
        loading={loading}
        onSelectBook={onSelectBook}
        isAdmin={isAdmin}
        onOpenAdmin={() => onNavigate('admin')}
      />

      {/* FULL-WIDTH EDITORIAL METHOD SECTION */}
      <section className="w-full bg-[#F2F3F1] border-y border-[#E2E5E2] py-20 lg:py-24">
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-14">
            <p className="text-xs font-medium tracking-wider text-[#115E46] mb-3">
              The Solvya Standard
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#121614] tracking-tight">
              Designed like a curated show, hosted like a circle of friends
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-12 pt-8 border-t border-[#DCDFD9]">
            <div>
              <p className="font-mono text-xs text-[#115E46] mb-3">01.</p>
              <h3 className="font-serif text-2xl font-semibold text-[#121614] mb-3">
                Intentional Stranger Trips
              </h3>
              <p className="text-sm text-[#525C57] leading-relaxed">
                Every Stranger Trip batch is capped between 14 and 20 travelers with verified registrations, structured ice-breakers, and warm campfire gatherings so solo travelers feel welcome from the first hour.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#115E46] mb-3">02.</p>
              <h3 className="font-serif text-2xl font-semibold text-[#121614] mb-3">
                Vetted Stays &amp; Women-Safe Protocols
              </h3>
              <p className="text-sm text-[#525C57] leading-relaxed">
                Handpicked boutique resorts, highland glamping sites, and trusted drivers across Kerala and North India — backed by dedicated trip captains and real-time group coordination.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-[#115E46] mb-3">03.</p>
              <h3 className="font-serif text-2xl font-semibold text-[#121614] mb-3">
                Runway-Precision Logistics
              </h3>
              <p className="text-sm text-[#525C57] leading-relaxed">
                Drawing from Solvya LLP and Grand Regalia Productions’ expertise in large-scale Kerala fashion events, every route, sunrise call-time, and dining experience runs seamlessly on schedule.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH FOUNDER SPOTLIGHT (LINKS TO ABOUT SURYA PAGE) */}
      <section className="w-full bg-[#0D1110] text-[#F5F5F2]">
        <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative min-h-[420px] lg:min-h-[560px] bg-[#161B19] overflow-hidden">
            <SafeImage
              src={MEDIA_ASSETS.suryaMugPortrait}
              alt="Surya Ravindran, Founder and CEO of Travel with Solvya"
              fallbackTitle="Surya Ravindran — Founder & CEO"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="lg:col-span-7 px-6 sm:px-10 lg:px-20 py-16 lg:py-24 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wider text-[#D8C298] mb-4">
              Leadership · Solvya LLP &amp; Grand Regalia Productions
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight">
              Led by Surya Ravindran
            </h2>
            <p className="mt-6 text-base text-white/80 leading-relaxed max-w-2xl">
              As Founder &amp; CEO of Travel with Solvya, and Show Director &amp; Managing Director associated with Solvya LLP and Grand Regalia Productions, Surya brings the creative precision of Kerala’s premier fashion and runway productions into unforgettable group travel and Stranger Trips.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-6 py-3.5 text-xs font-semibold tracking-wide bg-[#B8965A] text-[#0D1110] hover:bg-[#CCA96A] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Read Full About Surya Page</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="https://www.instagram.com/travel_with_solvya/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-white/80 hover:text-white inline-flex items-center gap-1.5 underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                <span>@travel_with_solvya</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
