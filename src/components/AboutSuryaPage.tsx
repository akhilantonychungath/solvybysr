import { ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { MEDIA_ASSETS } from '../data/starterTours';
import { SafeImage } from './SafeImage';
import type { AppView } from '../types';

interface AboutSuryaPageProps {
  onNavigate: (view: AppView) => void;
}

export function AboutSuryaPage({ onNavigate }: AboutSuryaPageProps) {
  return (
    <div className="w-full bg-[#FAFAFA]">
      {/* FULL-WIDTH EDITORIAL SPLIT HERO: SURYA RAVINDRAN */}
      <section className="w-full bg-[#0D1110] text-[#F5F5F2]">
        <div className="w-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Portrait Column — Clean Full-Bleed Framing, Zero Face Cropping */}
          <div className="lg:col-span-5 relative min-h-[460px] lg:min-h-[640px] bg-[#161B19] overflow-hidden">
            <SafeImage
              src={MEDIA_ASSETS.suryaMugPortrait}
              alt="Surya Ravindran seated in a tailored black blazer with her Solvya by SR coffee mug"
              fallbackTitle="Surya Ravindran — CEO & Show Director"
              className="w-full h-full object-cover object-top"
            />
          </div>

          {/* Editorial Bio Column */}
          <div className="lg:col-span-7 px-6 sm:px-10 lg:px-20 py-14 lg:py-24 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-wider text-[#D8C298] mb-4">
              Founder &amp; CEO · Travel with Solvya
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-semibold text-white leading-[1.08] tracking-tight">
              Surya Ravindran
            </h1>
            <p className="mt-4 text-sm sm:text-base font-medium text-white/75">
              Show Director &amp; Managing Director · Solvya LLP &amp; Grand Regalia Productions
            </p>

            <div className="mt-8 space-y-5 text-base text-white/82 leading-relaxed max-w-2xl">
              <p>
                Surya Ravindran is a Kerala-based entrepreneur, creative leader, and show director whose work spans luxury fashion productions and curated experiential travel. As the Founder and CEO behind <strong className="font-semibold text-white">Travel with Solvya</strong>, she designs small-batch Group Tours and Stranger Trips that turn solo journeys into safe, deeply memorable communities.
              </p>
              <p>
                Working as a Show Director and Managing Director associated with <strong className="font-semibold text-white">Solvya LLP</strong> and <strong className="font-semibold text-white">Grand Regalia Productions</strong>, she directs high-profile fashion and runway events across Kerala — bringing choreographed detail, hospitality elegance, and executive poise to every guest experience she leads.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-white/15 flex flex-wrap items-center gap-6">
              <a
                href="https://www.instagram.com/surya_ravindranofficial/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 text-xs font-semibold tracking-wide bg-[#B8965A] text-[#0D1110] hover:bg-[#CCA96A] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Follow @surya_ravindranofficial</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <a
                href="https://www.instagram.com/travel_with_solvya/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 text-xs font-medium text-white border border-white/30 hover:bg-white/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>@travel_with_solvya</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH FIXED IMAGE & TEXT COLLABORATING AREA (ZERO OVERLAP, EDITORIAL ALIGNMENT) */}
      <section className="w-full bg-[#FAFAFA] py-20 lg:py-28 border-b border-[#E2E5E2]">
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl mb-14 lg:mb-16">
            <p className="text-xs font-medium tracking-wider text-[#115E46] mb-3">
              Ventures &amp; Creative Collaborations
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#121614] leading-tight">
              Where Runway Direction Meets Community Travel
            </h2>
          </div>

          {/* Collaboration Row 1: Text Left (7 cols) + Portrait Right (5 cols) — Strictly Separated Container Math */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-8">
              <div className="pb-7 border-b border-[#E2E5E2]">
                <p className="font-mono text-xs text-[#115E46] mb-2">01. Solvya LLP × Travel with Solvya</p>
                <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#121614] mb-4">
                  Curating Safe, Aesthetic Stranger Trips &amp; Group Tours
                </h3>
                <p className="text-base text-[#4A534E] leading-relaxed">
                  Under Surya’s direction, Travel with Solvya reimagines group travel out of Kerala. Rather than crowded checklist itineraries, she builds intimate batches where young professionals, creators, and first-time solo travelers connect effortlessly across mountain campfires, coastal cliffs, and cross-country road expeditions.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-sm font-semibold text-[#121614] mb-2">
                    Women-Friendly &amp; Solo-First Design
                  </h4>
                  <p className="text-sm text-[#525C57] leading-relaxed">
                    Every accommodation, transport partner, and itinerary transition is personally vetted by the Solvya leadership team so female and solo travelers explore with complete peace of mind.
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#121614] mb-2">
                    Brand &amp; Hospitality Collaborations
                  </h4>
                  <p className="text-sm text-[#525C57] leading-relaxed">
                    Solvya LLP partners with boutique highland resorts, lifestyle creators, and destination hosts across Kerala to stage curated travel retreats and experiential content campaigns.
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('trips')}
                  className="px-6 py-3.5 text-xs font-semibold tracking-wide bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Browse Upcoming Trips</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Clean Portrait Card — Dedicated Image Frame + Separate Below-Frame Caption */}
            <div className="lg:col-span-5">
              <figure className="bg-white border border-[#E2E5E2] p-4 sm:p-5">
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#161B19]">
                  <SafeImage
                    src={MEDIA_ASSETS.suryaSmilePortrait}
                    alt="Portrait of Surya Ravindran, Founder of Travel with Solvya and Show Director in Kerala"
                    fallbackTitle="Surya Ravindran"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="pt-4 flex items-center justify-between gap-4 text-xs text-[#525C57]">
                  <div>
                    <p className="font-semibold text-[#121614]">Surya Ravindran</p>
                    <p className="mt-0.5">Founder &amp; CEO, Travel with Solvya · Solvya LLP</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[#115E46] font-medium whitespace-nowrap shrink-0">
                    <MapPin className="w-3.5 h-3.5" />
                    Kerala
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH RUNWAY & GRAND REGALIA PRODUCTIONS COLLABORATION SHOWCASE */}
      <section className="w-full bg-[#121614] text-[#F5F5F2] py-20 lg:py-28">
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end mb-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs text-[#D8C298] mb-3">
                02. Grand Regalia Productions × Solvya LLP
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-white leading-tight">
                Fashion &amp; Runway Show Direction in Kerala
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                Alongside Travel with Solvya, Surya serves as Show Director and Managing Director with Solvya LLP and Grand Regalia Productions — shaping stage choreography, designer showcases, lighting rhythm, and backstage production for Kerala’s standout fashion and runway events.
              </p>
            </div>
          </div>

          {/* Full-Width 16:9 Editorial Runway Feature Image */}
          <div className="w-full aspect-[16/9] max-h-[560px] overflow-hidden bg-[#0D1110] border border-white/10 mb-12">
            <SafeImage
              src={MEDIA_ASSETS.grandRegaliaRunway}
              alt="Luxury fashion runway event production directed in Kerala"
              fallbackTitle="Grand Regalia Productions — Kerala Runway Events"
              className="w-full h-full object-cover object-center"
            />
          </div>

          {/* Structured 3-Column Collaboration Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-white/15">
            <div>
              <h3 className="font-serif text-xl font-semibold text-white mb-2">
                Show Direction &amp; Choreography
              </h3>
              <p className="text-sm text-white/70 leading-relaxed">
                End-to-end runway pacing, model walk direction, designer sequence staging, and live technical cueing for couture and ethnic fashion showcases across Kochi and Kerala.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-white mb-2">
                Managing Direction &amp; Production
              </h3>
              <p className="text-sm text-white/70 leading-relaxed">
                Executive leadership across Solvya LLP and Grand Regalia Productions — uniting venue curation, partner sponsorships, designer hospitality, and media storytelling.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-white mb-2">
                Collaborations &amp; Partnerships
              </h3>
              <p className="text-sm text-white/70 leading-relaxed mb-4">
                Open for boutique resort partnerships, brand travel retreats, and Kerala fashion show collaborations through official Instagram channels.
              </p>
              <a
                href="https://www.instagram.com/surya_ravindranofficial/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#D8C298] hover:text-white inline-flex items-center gap-1.5 underline underline-offset-4"
              >
                <span>Connect with Surya on Instagram</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
