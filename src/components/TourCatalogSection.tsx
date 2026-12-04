import { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Check, ChevronDown, ChevronUp, MapPin, Search, Users } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { formatDateRange, formatInr, type Tour, type TourCategory } from '../types';

interface TourCatalogSectionProps {
  tours: Tour[];
  loading: boolean;
  onSelectBook: (tour: Tour) => void;
  showHeader?: boolean;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

const STATUS_LABELS: Record<Tour['status'], string> = {
  open: 'Open for Booking',
  filling_fast: 'Filling Fast',
  sold_out: 'Sold Out',
  archived: 'Archived',
};

export function TourCatalogSection({
  tours,
  loading,
  onSelectBook,
  showHeader = true,
  isAdmin = false,
  onOpenAdmin,
}: TourCatalogSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | TourCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const visibleTours = useMemo(() => {
    const queryLower = searchQuery.trim().toLowerCase();
    return tours
      .filter((t) => t.status !== 'archived' && t.isPublished)
      .filter((t) => (categoryFilter === 'all' ? true : t.category === categoryFilter))
      .filter((t) => {
        if (!queryLower) return true;
        return (
          t.title.toLowerCase().includes(queryLower) ||
          t.destination.toLowerCase().includes(queryLower) ||
          t.departureCity.toLowerCase().includes(queryLower)
        );
      })
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [tours, categoryFilter, searchQuery]);

  return (
    <section id="upcoming-trips" className="w-full bg-[#FAFAFA] py-20 lg:py-28">
      <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14">
        {showHeader && (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-[#E2E5E2]">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-wider text-[#115E46] mb-3">
                Curated Departures · Solvya LLP
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#121614] tracking-tight">
                Upcoming Group Tours &amp; Stranger Trips
              </h2>
              <p className="mt-4 text-base text-[#525C57] leading-relaxed">
                Small-batch itineraries departing from Kochi and across India. Every schedule is live-updated by our operations desk.
              </p>
            </div>

            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="self-start lg:self-end px-5 py-2.5 text-xs font-semibold border border-[#121614] text-[#121614] hover:bg-[#121614] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Edit Trips in Admin
              </button>
            )}
          </div>
        )}

        {/* Interactive Filter Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-8">
          <div
            role="tablist"
            aria-label="Filter travel programs"
            className="inline-flex items-center p-1 bg-[#EFEFEF] self-start"
          >
            {(
              [
                { id: 'all', label: 'All Trips' },
                { id: 'stranger_trip', label: 'Stranger Trips' },
                { id: 'group_tour', label: 'Group Tours' },
              ] as const
            ).map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#121614] text-white'
                      : 'text-[#525C57] hover:text-[#121614]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-[#6B746F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination or city..."
              aria-label="Search destination or departure city"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DCE0DC] text-[#121614] placeholder:text-[#7A847E] focus:outline-none focus:border-[#115E46]"
            />
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {[1, 2, 3].map((idx) => (
              <div key={idx} className="bg-white border border-[#E2E5E2] animate-pulse">
                <div className="aspect-[4/3] bg-[#EAECE9]" />
                <div className="p-7 space-y-4">
                  <div className="h-3 w-40 bg-[#EAECE9]" />
                  <div className="h-7 w-3/4 bg-[#EAECE9]" />
                  <div className="h-16 w-full bg-[#EAECE9]" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleTours.length === 0 ? (
          <div className="w-full bg-white border border-[#E2E5E2] p-14 text-center">
            <p className="font-serif text-2xl text-[#121614] mb-2">No matching trips found</p>
            <p className="text-sm text-[#525C57] mb-6">
              Try clearing your filter or search query to see all upcoming Travel with Solvya departures.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 text-xs font-semibold bg-[#121614] text-white hover:bg-[#115E46] transition-colors"
            >
              Show All Upcoming Trips
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 items-start">
            {visibleTours.map((tour) => {
              const seatsRemaining = Math.max(0, tour.maxSpots - tour.spotsBooked);
              const isSoldOut = tour.status === 'sold_out' || seatsRemaining === 0;
              const isExpanded = expandedId === tour.id;

              return (
                <article
                  key={tour.id}
                  className="bg-white border border-[#E2E5E2] flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {/* Editorial 4:3 Media Frame */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#161B19]">
                    <SafeImage
                      src={tour.imageUrl}
                      alt={tour.title}
                      fallbackTitle={tour.destination}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-white">
                      <span className="text-xs font-medium tracking-wide text-white/95">
                        {tour.category === 'stranger_trip' ? 'Stranger Trip' : 'Group Tour'}
                        <span aria-hidden="true" className="mx-2 opacity-60">·</span>
                        {tour.durationLabel}
                      </span>
                      <span className="font-mono text-sm font-medium tabular-nums text-white">
                        {formatInr(tour.priceInr)}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-7 flex flex-col flex-1">
                    {/* Unboxed Metadata Line (Zero-Pill Discipline) */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#525C57] mb-3">
                      <span className={tour.status === 'filling_fast' ? 'text-[#9A5B13] font-semibold' : tour.status === 'sold_out' ? 'text-[#9F2A2A] font-semibold' : 'text-[#115E46] font-semibold'}>
                        {STATUS_LABELS[tour.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {seatsRemaining} of {tour.maxSpots} seats left
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl font-semibold text-[#121614] leading-snug mb-3">
                      {tour.title}
                    </h3>

                    <p className="text-sm text-[#525C57] leading-relaxed mb-5">
                      {tour.summary}
                    </p>

                    {/* Trip Logistics */}
                    <div className="space-y-2 py-4 border-y border-[#ECEEED] text-xs text-[#3C4540] mb-5">
                      <div className="flex items-center gap-2.5">
                        <MapPin className="w-3.5 h-3.5 text-[#115E46] shrink-0" />
                        <span className="truncate">
                          {tour.destination} — Departs {tour.departureCity}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-3.5 h-3.5 text-[#115E46] shrink-0" />
                        <span className="font-mono tabular-nums">
                          {formatDateRange(tour.startDate, tour.endDate)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <Users className="w-3.5 h-3.5 text-[#115E46] shrink-0" />
                        <span>
                          Per-person tariff: <strong className="font-mono tabular-nums text-[#121614]">{formatInr(tour.priceInr)}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Expandable Highlights & Inclusions */}
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : tour.id)}
                      className="flex items-center justify-between w-full text-left text-xs font-semibold text-[#121614] hover:text-[#115E46] transition-colors mb-4"
                    >
                      <span>{isExpanded ? 'Hide Itinerary Highlights & Inclusions' : 'View Highlights & Inclusions'}</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {isExpanded && (
                      <div className="mb-6 space-y-4 pt-3 border-t border-[#ECEEED] text-xs text-[#4A534E]">
                        {tour.highlights.length > 0 && (
                          <div>
                            <p className="font-semibold text-[#121614] mb-2">Experience Highlights</p>
                            <ul className="space-y-1.5">
                              {tour.highlights.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 leading-relaxed">
                                  <Check className="w-3.5 h-3.5 text-[#115E46] shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {tour.inclusions.length > 0 && (
                          <div>
                            <p className="font-semibold text-[#121614] mb-2">Included in Tariff</p>
                            <ul className="space-y-1.5">
                              {tour.inclusions.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 leading-relaxed">
                                  <Check className="w-3.5 h-3.5 text-[#B8965A] shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Primary Action */}
                    <div className="mt-auto pt-2">
                      <button
                        type="button"
                        disabled={isSoldOut}
                        onClick={() => onSelectBook(tour)}
                        className={`w-full py-3 px-5 text-xs font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors ${
                          isSoldOut
                            ? 'bg-[#E5E8E6] text-[#7A847E] cursor-not-allowed'
                            : 'bg-[#115E46] text-white hover:bg-[#0C4735]'
                        }`}
                      >
                        <span>{isSoldOut ? 'Batch Sold Out' : 'Reserve Your Seat'}</span>
                        {!isSoldOut && <ArrowRight className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
