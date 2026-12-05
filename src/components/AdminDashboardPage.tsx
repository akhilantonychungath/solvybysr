import React, { useMemo, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  ExternalLink,
  KeyRound,
  LogOut,
  Plus,
  ShieldAlert,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, formatAuthError, handleFirestoreError, OperationType } from '../firebase';
import { TOUR_COVER_PRESETS } from '../data/starterTours';
import { SafeImage } from './SafeImage';
import {
  ADMIN_ALIAS_EMAIL,
  ADMIN_EMAIL,
  ADMIN_USERNAME,
  FIELD_LIMITS,
  formatDateRange,
  formatInr,
  sanitizeSlugId,
  type AppView,
  type Booking,
  type BookingStatus,
  type ContactInquiry,
  type ContactStatus,
  type Tour,
  type TourFormData,
} from '../types';

interface AdminDashboardPageProps {
  user: User | null;
  isAdmin: boolean;
  isBootstrapAdmin: boolean;
  tours: Tour[];
  liveToursCount: number;
  bookings: Booking[];
  contacts: ContactInquiry[];
  contactsError: string | null;
  onSignIn: () => Promise<void>;
  onAdminIdSignIn: (identifier: string, password: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onSeedStarterTours: () => Promise<void>;
  onNavigate: (view: AppView) => void;
}

const EMPTY_TOUR_FORM: TourFormData = {
  title: '',
  category: 'stranger_trip',
  destination: '',
  departureCity: 'Kochi, Kerala',
  startDate: '2027-01-15',
  endDate: '2027-01-17',
  durationLabel: '3 Days / 2 Nights',
  priceInr: 7500,
  maxSpots: 18,
  spotsBooked: 0,
  imageUrl: TOUR_COVER_PRESETS[0].url,
  summary: '',
  highlights: [
    'Curated group ice-breaker & evening campfire gathering',
    'Dedicated Travel with Solvya trip captain',
  ],
  inclusions: [
    'AC transport from departure hub',
    'Boutique stay & curated meals',
  ],
  status: 'open',
  featured: true,
  isPublished: true,
};

export function AdminDashboardPage({
  user,
  isAdmin,
  isBootstrapAdmin,
  tours,
  liveToursCount,
  bookings,
  contacts,
  contactsError,
  onSignIn,
  onAdminIdSignIn,
  onSignOut,
  onSeedStarterTours,
  onNavigate,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<'tours' | 'bookings' | 'contacts'>('tours');
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [contactFilter, setContactFilter] = useState<'all' | ContactStatus>('all');
  const [editingTourId, setEditingTourId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showAdminGrant, setShowAdminGrant] = useState(false);
  const [grantUid, setGrantUid] = useState('');
  const [grantEmail, setGrantEmail] = useState(ADMIN_ALIAS_EMAIL);
  const [grantSaving, setGrantSaving] = useState(false);
  const [loginUserId, setLoginUserId] = useState(ADMIN_USERNAME);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [formData, setFormData] = useState<TourFormData>(EMPTY_TOUR_FORM);
  const [highlightsText, setHighlightsText] = useState(EMPTY_TOUR_FORM.highlights.join('\n'));
  const [inclusionsText, setInclusionsText] = useState(EMPTY_TOUR_FORM.inclusions.join('\n'));
  const [savingTour, setSavingTour] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteContactId, setConfirmDeleteContactId] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [adminNoteDrafts, setAdminNoteDrafts] = useState<Record<string, string>>({});
  const [contactNoteDrafts, setContactNoteDrafts] = useState<Record<string, string>>({});
  const [bannerMsg, setBannerMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const metrics = useMemo(() => {
    const activeTrips = tours.filter((t) => !t.isStarterPreview && t.status !== 'archived').length;
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
    const confirmedRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPriceInr, 0);
    const newContacts = contacts.filter((c) => c.status === 'new').length;
    return {
      activeTrips,
      totalBookings: bookings.length,
      pendingBookings,
      confirmedRevenue,
      newContacts,
    };
  }, [tours, bookings, contacts]);

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'all') return bookings;
    return bookings.filter((b) => b.status === bookingFilter);
  }, [bookings, bookingFilter]);

  const filteredContacts = useMemo(() => {
    if (contactFilter === 'all') return contacts;
    return contacts.filter((c) => c.status === contactFilter);
  }, [contacts, contactFilter]);

  const openNewTourEditor = () => {
    setEditingTourId(null);
    setFormData(EMPTY_TOUR_FORM);
    setHighlightsText(EMPTY_TOUR_FORM.highlights.join('\n'));
    setInclusionsText(EMPTY_TOUR_FORM.inclusions.join('\n'));
    setShowEditor(true);
    setBannerMsg(null);
  };

  const openEditTour = (tour: Tour) => {
    setEditingTourId(tour.id);
    setFormData({
      title: tour.title,
      category: tour.category,
      destination: tour.destination,
      departureCity: tour.departureCity,
      startDate: tour.startDate,
      endDate: tour.endDate,
      durationLabel: tour.durationLabel,
      priceInr: tour.priceInr,
      maxSpots: tour.maxSpots,
      spotsBooked: tour.spotsBooked,
      imageUrl: tour.imageUrl,
      summary: tour.summary,
      highlights: tour.highlights,
      inclusions: tour.inclusions,
      status: tour.status,
      featured: tour.featured,
      isPublished: tour.isPublished,
    });
    setHighlightsText(tour.highlights.join('\n'));
    setInclusionsText(tour.inclusions.join('\n'));
    setShowEditor(true);
    setBannerMsg(null);
  };

  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setBannerMsg(null);

    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim().slice(0, FIELD_LIMITS.arrayItemMax))
      .filter(Boolean)
      .slice(0, FIELD_LIMITS.highlightsMaxItems);

    const inclusions = inclusionsText
      .split('\n')
      .map((s) => s.trim().slice(0, FIELD_LIMITS.arrayItemMax))
      .filter(Boolean)
      .slice(0, FIELD_LIMITS.inclusionsMaxItems);

    const cleanTitle = formData.title.trim().slice(0, FIELD_LIMITS.tourTitleMax);
    const cleanDest = formData.destination.trim().slice(0, FIELD_LIMITS.destinationMax);
    const cleanDep = formData.departureCity.trim().slice(0, FIELD_LIMITS.departureCityMax);
    const cleanDuration = formData.durationLabel.trim().slice(0, FIELD_LIMITS.durationMax);
    const cleanSummary = formData.summary.trim().slice(0, FIELD_LIMITS.summaryMax);
    const cleanImage = formData.imageUrl.trim().slice(0, FIELD_LIMITS.imageUrlMax);

    if (cleanTitle.length < FIELD_LIMITS.tourTitleMin) {
      setBannerMsg({ type: 'error', text: 'Tour title must be at least 3 characters.' });
      return;
    }
    if (cleanSummary.length < FIELD_LIMITS.summaryMin) {
      setBannerMsg({ type: 'error', text: 'Please add a short summary (at least 10 characters).' });
      return;
    }
    if (formData.priceInr < FIELD_LIMITS.priceMin || formData.priceInr > FIELD_LIMITS.priceMax) {
      setBannerMsg({
        type: 'error',
        text: `Price must be between ₹${FIELD_LIMITS.priceMin} and ₹${FIELD_LIMITS.priceMax}.`,
      });
      return;
    }
    if (formData.spotsBooked > formData.maxSpots) {
      setBannerMsg({ type: 'error', text: 'Booked seats cannot exceed maximum seats.' });
      return;
    }

    setSavingTour(true);
    const isExistingLiveDoc =
      editingTourId && !tours.find((t) => t.id === editingTourId)?.isStarterPreview;
    const targetId = isExistingLiveDoc ? editingTourId! : sanitizeSlugId(cleanTitle);

    try {
      if (isExistingLiveDoc) {
        await updateDoc(doc(db, 'tours', targetId), {
          title: cleanTitle,
          category: formData.category,
          destination: cleanDest,
          departureCity: cleanDep,
          startDate: formData.startDate,
          endDate: formData.endDate,
          durationLabel: cleanDuration,
          priceInr: Number(formData.priceInr),
          maxSpots: Number(formData.maxSpots),
          spotsBooked: Number(formData.spotsBooked),
          imageUrl: cleanImage || TOUR_COVER_PRESETS[0].url,
          summary: cleanSummary,
          highlights,
          inclusions,
          status: formData.status,
          featured: formData.featured,
          isPublished: formData.isPublished,
          updatedAt: serverTimestamp(),
        });
        setBannerMsg({ type: 'success', text: `Updated "${cleanTitle}" live on the website.` });
      } else {
        await setDoc(doc(db, 'tours', targetId), {
          title: cleanTitle,
          category: formData.category,
          destination: cleanDest,
          departureCity: cleanDep,
          startDate: formData.startDate,
          endDate: formData.endDate,
          durationLabel: cleanDuration,
          priceInr: Number(formData.priceInr),
          maxSpots: Number(formData.maxSpots),
          spotsBooked: Number(formData.spotsBooked),
          imageUrl: cleanImage || TOUR_COVER_PRESETS[0].url,
          summary: cleanSummary,
          highlights,
          inclusions,
          status: formData.status,
          featured: formData.featured,
          isPublished: formData.isPublished,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setBannerMsg({ type: 'success', text: `Published new trip "${cleanTitle}" to Firestore.` });
      }
      setShowEditor(false);
      setEditingTourId(null);
    } catch (err) {
      try {
        handleFirestoreError(
          err,
          isExistingLiveDoc ? OperationType.UPDATE : OperationType.CREATE,
          `tours/${targetId}`
        );
      } catch {
        setBannerMsg({
          type: 'error',
          text: 'Could not save tour. Verify all fields and your admin account status.',
        });
      }
    } finally {
      setSavingTour(false);
    }
  };

  const handleDeleteTour = async (tourId: string) => {
    setActionBusyId(tourId);
    setBannerMsg(null);
    try {
      await deleteDoc(doc(db, 'tours', tourId));
      setConfirmDeleteId(null);
      setBannerMsg({ type: 'success', text: 'Tour removed from Firestore.' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `tours/${tourId}`);
      } catch {
        setBannerMsg({ type: 'error', text: 'Failed to delete tour.' });
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleBookingDecision = async (booking: Booking, nextStatus: BookingStatus) => {
    setActionBusyId(booking.id);
    setBannerMsg(null);
    const parentTour = tours.find((t) => t.id === booking.tourId && !t.isStarterPreview);
    const noteText = (adminNoteDrafts[booking.id] ?? booking.adminNotes ?? '')
      .trim()
      .slice(0, FIELD_LIMITS.notesMax);

    try {
      const batch = writeBatch(db);
      const bookingRef = doc(db, 'bookings', booking.id);
      const bookingUpdate: Record<string, unknown> = {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (noteText) {
        bookingUpdate.adminNotes = noteText;
      }
      batch.update(bookingRef, bookingUpdate);

      // Atomically sync seat count on parent tour when transitioning to/from confirmed
      if (parentTour) {
        let seatDelta = 0;
        if (booking.status !== 'confirmed' && nextStatus === 'confirmed') {
          seatDelta = booking.guestsCount;
        } else if (booking.status === 'confirmed' && nextStatus !== 'confirmed') {
          seatDelta = -booking.guestsCount;
        }

        if (seatDelta !== 0) {
          const nextSpots = Math.max(
            0,
            Math.min(parentTour.maxSpots, parentTour.spotsBooked + seatDelta)
          );
          const nextTourStatus =
            nextSpots >= parentTour.maxSpots
              ? 'sold_out'
              : parentTour.maxSpots - nextSpots <= 5
              ? 'filling_fast'
              : 'open';

          batch.update(doc(db, 'tours', parentTour.id), {
            spotsBooked: nextSpots,
            status: nextTourStatus,
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch.commit();
      setBannerMsg({
        type: 'success',
        text: `Booking for ${booking.travelerName} marked as ${nextStatus}.`,
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
      } catch {
        setBannerMsg({
          type: 'error',
          text: 'Could not update booking status. Check seat capacity and permissions.',
        });
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleContactUpdate = async (inquiry: ContactInquiry, nextStatus: ContactStatus) => {
    setActionBusyId(inquiry.id);
    setBannerMsg(null);
    const noteText = (contactNoteDrafts[inquiry.id] ?? inquiry.adminNotes ?? '')
      .trim()
      .slice(0, FIELD_LIMITS.notesMax);

    try {
      const updatePayload: Record<string, unknown> = {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      };
      if (noteText) {
        updatePayload.adminNotes = noteText;
      }
      await updateDoc(doc(db, 'contacts', inquiry.id), updatePayload);
      setBannerMsg({
        type: 'success',
        text: `Inquiry from ${inquiry.name} marked as ${nextStatus.replace('_', ' ')}.`,
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `contacts/${inquiry.id}`);
      } catch {
        setBannerMsg({
          type: 'error',
          text: 'Could not update inquiry. Ensure /contacts Firestore rules are published.',
        });
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteContact = async (contactId: string) => {
    setActionBusyId(contactId);
    setBannerMsg(null);
    try {
      await deleteDoc(doc(db, 'contacts', contactId));
      setConfirmDeleteContactId(null);
      setBannerMsg({ type: 'success', text: 'Contact inquiry removed from Firestore.' });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `contacts/${contactId}`);
      } catch {
        setBannerMsg({ type: 'error', text: 'Failed to delete contact inquiry.' });
      }
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAdminGateLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (!loginUserId.trim() || !loginPassword) {
      setLoginError('Please enter both Admin User ID and Password.');
      return;
    }
    setLoginBusy(true);
    try {
      await onAdminIdSignIn(loginUserId, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setLoginError(formatAuthError(err));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleGrantAdminAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBootstrapAdmin) return;
    const cleanUid = grantUid.trim();
    const cleanEmail = grantEmail.trim();
    if (!FIELD_LIMITS.idPattern.test(cleanUid)) {
      setBannerMsg({ type: 'error', text: 'Enter a valid Firebase Auth UID (letters, numbers, - or _).' });
      return;
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setBannerMsg({ type: 'error', text: 'Enter a valid email address for the admin record.' });
      return;
    }
    setGrantSaving(true);
    setBannerMsg(null);
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        email: cleanEmail,
        createdAt: serverTimestamp(),
      });
      setGrantUid('');
      setShowAdminGrant(false);
      setBannerMsg({
        type: 'success',
        text: `Authorized admin UID ${cleanUid} (${cleanEmail}) in Firestore /admins.`,
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `admins/${cleanUid}`);
      } catch {
        setBannerMsg({
          type: 'error',
          text: 'Could not authorize admin UID. Ensure you are signed in as the bootstrap admin.',
        });
      }
    } finally {
      setGrantSaving(false);
    }
  };

  // Unauthenticated Gate
  if (!user) {
    return (
      <section className="w-full min-h-[76vh] bg-[#0D1110] text-white py-20">
        <div className="max-w-md mx-auto px-5">
          <div className="text-center mb-8">
            <p className="text-xs font-medium tracking-wider text-[#D8C298] mb-3">
              Admin Console · Solvya LLP
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-3">
              Admin Authentication
            </h1>
            <p className="text-sm text-white/75 leading-relaxed">
              Sign in with Admin User ID (<span className="font-mono text-[#D8C298]">{ADMIN_USERNAME}</span>) or the verified Google admin account (<span className="font-mono text-[#D8C298]">{ADMIN_EMAIL}</span>).
            </p>
          </div>

          {loginError && (
            <div className="mb-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#9F2A2A]">
              {loginError}
            </div>
          )}

          <form
            onSubmit={handleAdminGateLogin}
            className="bg-[#161B19] border border-white/15 p-6 space-y-4 mb-4"
          >
            <div>
              <label htmlFor="gate-admin-id" className="block text-xs font-medium text-white/80 mb-1.5">
                Admin User ID
              </label>
              <input
                id="gate-admin-id"
                type="text"
                autoComplete="username"
                value={loginUserId}
                onChange={(e) => setLoginUserId(e.target.value)}
                placeholder={ADMIN_USERNAME}
                className="w-full px-3.5 py-2.5 text-sm bg-[#0D1110] border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[#D8C298]"
              />
            </div>
            <div>
              <label htmlFor="gate-admin-pw" className="block text-xs font-medium text-white/80 mb-1.5">
                Password
              </label>
              <input
                id="gate-admin-pw"
                type="password"
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#0D1110] border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-[#D8C298]"
              />
            </div>
            <button
              type="submit"
              disabled={loginBusy}
              className="w-full py-3 text-xs font-semibold bg-[#B8965A] text-[#0D1110] hover:bg-[#CCA96A] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>{loginBusy ? 'Signing In...' : 'Sign In with Admin User ID'}</span>
            </button>
          </form>

          <button
            type="button"
            disabled={loginBusy}
            onClick={async () => {
              setLoginError(null);
              setLoginBusy(true);
              try {
                await onSignIn();
              } catch (err) {
                setLoginError(formatAuthError(err));
              } finally {
                setLoginBusy(false);
              }
            }}
            className="w-full py-3 text-xs font-semibold border border-white/25 text-white hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            Sign In as Admin with Google
          </button>
        </div>
      </section>
    );
  }

  // Signed in as Non-Admin Gate
  if (!isAdmin) {
    return (
      <section className="w-full min-h-[76vh] bg-[#FAFAFA] py-20">
        <div className="max-w-xl mx-auto px-5 bg-white border border-[#E2E5E2] p-10 text-center">
          <ShieldAlert className="w-10 h-10 text-[#9A5B13] mx-auto mb-4" strokeWidth={1.6} />
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#121614] mb-3">
            Admin Access Restricted
          </h1>
          <p className="text-sm text-[#525C57] leading-relaxed mb-2">
            You are signed in as <strong className="font-mono text-[#121614]">{user.email}</strong>.
          </p>
          <p className="text-xs font-mono text-[#525C57] bg-[#F7F8F7] border border-[#E2E5E2] px-3 py-2 mb-4 select-all">
            Firebase UID: {user.uid}
          </p>
          <p className="text-sm text-[#525C57] leading-relaxed mb-8">
            Admin permissions require{' '}
            <strong className="font-mono text-[#115E46]">{ADMIN_EMAIL}</strong> or authorization of this UID in Firestore <code className="font-mono">/admins/{user.uid}</code>.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className="px-5 py-2.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735]"
            >
              Go to My Bookings
            </button>
            <button
              type="button"
              onClick={async () => {
                await onSignOut();
              }}
              className="px-5 py-2.5 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1]"
            >
              Sign Out &amp; Switch Account
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full min-h-[84vh] bg-[#FAFAFA] pb-20">
      {/* Admin Top Header Band */}
      <div className="w-full bg-[#0D1110] text-white border-b border-white/10 py-10">
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-mono text-[#D8C298] mb-2">
              Verified Admin · {user.email}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              Travel with Solvya — Admin Console
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isBootstrapAdmin && (
              <button
                type="button"
                onClick={() => setShowAdminGrant((prev) => !prev)}
                className="px-4 py-2.5 text-xs font-medium border border-white/25 text-white hover:bg-white/10 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Authorize Admin UID</span>
              </button>
            )}
            <a
              href="https://console.firebase.google.com/project/level-bulwark-g4cnq/firestore"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 text-xs font-medium border border-white/25 text-[#D8C298] hover:bg-white/10 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>Firebase Console</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={openNewTourEditor}
              className="px-5 py-2.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Upcoming Trip</span>
            </button>
            {liveToursCount === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={async () => {
                  setSeeding(true);
                  await onSeedStarterTours();
                  setSeeding(false);
                }}
                className="px-5 py-2.5 text-xs font-semibold bg-[#B8965A] text-[#0D1110] hover:bg-[#CCA96A] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Database className="w-4 h-4" />
                <span>{seeding ? 'Publishing...' : 'Publish 4 Starter Trips'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2.5 text-xs font-medium border border-white/25 text-white/90 hover:bg-white/10 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4-Column Operational KPI Strip */}
      <div className="w-full bg-white border-b border-[#E2E5E2]">
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E5E2]">
          <div className="py-6 lg:pr-8">
            <p className="text-xs text-[#525C57]">Live Firestore Trips</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#121614] mt-1">
              {metrics.activeTrips}
            </p>
          </div>
          <div className="py-6 lg:px-8">
            <p className="text-xs text-[#525C57]">Total Traveler Bookings</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#121614] mt-1">
              {metrics.totalBookings}
            </p>
          </div>
          <div className="py-6 lg:px-8">
            <p className="text-xs text-[#525C57]">Pending Confirmation</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#9A5B13] mt-1">
              {metrics.pendingBookings}
            </p>
          </div>
          <div className="py-6 lg:pl-8">
            <p className="text-xs text-[#525C57]">Confirmed Booking Value</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#115E46] mt-1">
              {formatInr(metrics.confirmedRevenue)}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 pt-8">
        {showAdminGrant && isBootstrapAdmin && (
          <form
            onSubmit={handleGrantAdminAccess}
            className="mb-6 bg-white border border-[#121614] p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#115E46]">
                  Bootstrap Admin Action · /admins/&#123;uid&#125;
                </p>
                <h2 className="font-serif text-xl font-semibold text-[#121614]">
                  Authorize Admin User ID ({ADMIN_USERNAME})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminGrant(false)}
                className="p-1.5 text-[#525C57] hover:bg-[#F2F3F1]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#525C57]">
              Create <code className="font-mono">{ADMIN_ALIAS_EMAIL}</code> in Firebase Console → Authentication → Users, then paste its User UID below to grant Admin Console access.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#121614] mb-1">
                  Firebase Auth UID *
                </label>
                <input
                  type="text"
                  required
                  value={grantUid}
                  onChange={(e) => setGrantUid(e.target.value)}
                  placeholder="Paste UID from Firebase Auth"
                  className="w-full px-3 py-2 text-xs font-mono border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#121614] mb-1">
                  Account Email *
                </label>
                <input
                  type="email"
                  required
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>
              <button
                type="submit"
                disabled={grantSaving}
                className="px-5 py-2.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] disabled:opacity-50"
              >
                {grantSaving ? 'Authorizing...' : 'Grant Admin Access'}
              </button>
            </div>
          </form>
        )}

        {bannerMsg && (
          <div
            className={`mb-6 p-4 text-xs border flex items-center justify-between ${
              bannerMsg.type === 'success'
                ? 'bg-[#F2F7F5] border-[#B8D8CA] text-[#115E46]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#9F2A2A]'
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button type="button" onClick={() => setBannerMsg(null)} aria-label="Dismiss message">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Workspace Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div role="tablist" className="inline-flex p-1 bg-[#EFEFEF]">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'tours'}
              onClick={() => setActiveTab('tours')}
              className={`px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'tours'
                  ? 'bg-[#121614] text-white'
                  : 'text-[#525C57] hover:text-[#121614]'
              }`}
            >
              Upcoming Group Tours &amp; Stranger Trips ({tours.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'bookings'}
              onClick={() => setActiveTab('bookings')}
              className={`px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'bookings'
                  ? 'bg-[#121614] text-white'
                  : 'text-[#525C57] hover:text-[#121614]'
              }`}
            >
              Traveler Bookings ({bookings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'contacts'}
              onClick={() => setActiveTab('contacts')}
              className={`px-5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'contacts'
                  ? 'bg-[#121614] text-white'
                  : 'text-[#525C57] hover:text-[#121614]'
              }`}
            >
              Contact Inquiries ({contacts.length}
              {metrics.newContacts > 0 ? ` · ${metrics.newContacts} new` : ''})
            </button>
          </div>

          {activeTab === 'bookings' && (
            <div className="inline-flex p-1 bg-[#EFEFEF]">
              {(['all', 'pending', 'confirmed', 'cancelled'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setBookingFilter(status)}
                  className={`px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                    bookingFilter === status
                      ? 'bg-white text-[#121614]'
                      : 'text-[#525C57] hover:text-[#121614]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'contacts' && (
            <div className="inline-flex p-1 bg-[#EFEFEF]">
              {(['all', 'new', 'in_progress', 'resolved'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setContactFilter(status)}
                  className={`px-3.5 py-2 text-xs font-medium capitalize transition-colors ${
                    contactFilter === status
                      ? 'bg-white text-[#121614]'
                      : 'text-[#525C57] hover:text-[#121614]'
                  }`}
                >
                  {status.replace('_', ' ')}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* TOUR CREATE / EDIT FORM PANEL */}
        {showEditor && (
          <div className="mb-10 bg-white border border-[#121614] p-6 sm:p-8">
            <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#E2E5E2]">
              <div>
                <p className="text-xs font-medium text-[#115E46]">
                  {editingTourId ? 'Edit Travel Program' : 'Create New Travel Program'}
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#121614]">
                  {editingTourId ? formData.title : 'New Group Tour or Stranger Trip'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="w-9 h-9 flex items-center justify-center text-[#525C57] hover:bg-[#F2F3F1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTour} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Trip Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.tourTitleMax}
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Vagamon Highlands & Starlight Campfire"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Program Type *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        category: e.target.value as TourFormData['category'],
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] bg-white focus:outline-none focus:border-[#115E46]"
                  >
                    <option value="stranger_trip">Stranger Trip</option>
                    <option value="group_tour">Group Tour</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Destination *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.destinationMax}
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                    placeholder="Munnar & Suryanelli, Kerala"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Departure City *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.departureCityMax}
                    value={formData.departureCity}
                    onChange={(e) => setFormData({ ...formData, departureCity: e.target.value })}
                    placeholder="Kochi, Kerala"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Duration Label *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.durationMax}
                    value={formData.durationLabel}
                    onChange={(e) => setFormData({ ...formData, durationLabel: e.target.value })}
                    placeholder="3 Days / 2 Nights"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Price per Person (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={FIELD_LIMITS.priceMin}
                    max={FIELD_LIMITS.priceMax}
                    value={formData.priceInr}
                    onChange={(e) => setFormData({ ...formData, priceInr: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Max Seats *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={FIELD_LIMITS.maxSpotsMax}
                    value={formData.maxSpots}
                    onChange={(e) => setFormData({ ...formData, maxSpots: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Seats Booked
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={formData.maxSpots}
                    value={formData.spotsBooked}
                    onChange={(e) =>
                      setFormData({ ...formData, spotsBooked: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as TourFormData['status'] })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] bg-white focus:outline-none focus:border-[#115E46]"
                  >
                    <option value="open">Open for Booking</option>
                    <option value="filling_fast">Filling Fast</option>
                    <option value="sold_out">Sold Out</option>
                    <option value="archived">Archived (Hidden)</option>
                  </select>
                </div>
              </div>

              {/* Cover Photography Selector */}
              <div>
                <label className="block text-xs font-semibold text-[#121614] mb-2">
                  Cover Photograph (Select Preset or Paste Image URL)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                  {TOUR_COVER_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                      className={`text-left border p-1.5 transition-colors ${
                        formData.imageUrl === preset.url
                          ? 'border-[#115E46] bg-[#F2F7F5]'
                          : 'border-[#E2E5E2] hover:border-[#121614]'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden mb-1.5">
                        <SafeImage
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <p className="text-[11px] font-medium text-[#121614] truncate">{preset.label}</p>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.imageUrlMax}
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="/src/assets/images/... or https://..."
                  className="w-full px-3.5 py-2 text-xs font-mono border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                  Editorial Overview / Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={FIELD_LIMITS.summaryMax}
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  placeholder="Describe the route, community vibe, and experience..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Experience Highlights (One per line, max 8)
                  </label>
                  <textarea
                    rows={4}
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Tariff Inclusions (One per line, max 10)
                  </label>
                  <textarea
                    rows={4}
                    value={inclusionsText}
                    onChange={(e) => setInclusionsText(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E2E5E2]">
                <div className="flex items-center gap-6 text-xs text-[#121614]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isPublished}
                      onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                      className="accent-[#115E46] w-4 h-4"
                    />
                    <span>Published on public site</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      className="accent-[#115E46] w-4 h-4"
                    />
                    <span>Featured trip</span>
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="px-5 py-2.5 text-xs font-semibold border border-[#DCE0DC] text-[#525C57]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingTour}
                    className="px-7 py-2.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] disabled:opacity-50"
                  >
                    {savingTour
                      ? 'Saving to Firestore...'
                      : editingTourId
                      ? 'Save Trip Changes'
                      : 'Publish New Trip'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* TAB 1: MANAGE TOURS TABLE */}
        {activeTab === 'tours' && (
          <div className="bg-white border border-[#E2E5E2] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="border-b border-[#E2E5E2] bg-[#F7F8F7] text-xs font-semibold text-[#525C57]">
                  <th className="py-3.5 px-5">Trip Program</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Dates</th>
                  <th className="py-3.5 px-4">Tariff</th>
                  <th className="py-3.5 px-4">Seats</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEEED] text-sm">
                {tours.map((tour) => (
                  <tr key={tour.id} className="hover:bg-[#FAFAFA]">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-16 h-11 overflow-hidden bg-[#161B19] shrink-0">
                          <SafeImage
                            src={tour.imageUrl}
                            alt={tour.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-[#121614] leading-snug">{tour.title}</p>
                          <p className="text-xs text-[#525C57]">
                            {tour.destination} · {tour.departureCity}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-[#3C4540] whitespace-nowrap">
                      {tour.category === 'stranger_trip' ? 'Stranger Trip' : 'Group Tour'}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs tabular-nums text-[#3C4540] whitespace-nowrap">
                      {formatDateRange(tour.startDate, tour.endDate)}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs font-semibold tabular-nums text-[#121614] whitespace-nowrap">
                      {formatInr(tour.priceInr)}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs tabular-nums text-[#3C4540] whitespace-nowrap">
                      {tour.spotsBooked} / {tour.maxSpots}
                    </td>
                    <td className="py-4 px-4 text-xs whitespace-nowrap">
                      <span
                        className={
                          tour.isStarterPreview
                            ? 'text-[#9A5B13] font-medium'
                            : tour.isPublished
                            ? 'text-[#115E46] font-medium'
                            : 'text-[#6B746F]'
                        }
                      >
                        {tour.isStarterPreview
                          ? 'Preview Only'
                          : tour.isPublished
                          ? `Live · ${tour.status.replace('_', ' ')}`
                          : 'Draft'}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditTour(tour)}
                          className="px-3 py-1.5 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:border-[#115E46] hover:text-[#115E46] inline-flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {!tour.isStarterPreview && (
                          confirmDeleteId === tour.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={actionBusyId === tour.id}
                                onClick={() => handleDeleteTour(tour.id)}
                                className="px-3 py-1.5 text-xs font-semibold bg-[#9F2A2A] text-white"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 text-xs text-[#525C57]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tour.id)}
                              aria-label={`Delete ${tour.title}`}
                              className="p-1.5 text-[#7A847E] hover:text-[#9F2A2A]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: TRAVELER BOOKINGS MANAGEMENT */}
        {activeTab === 'bookings' && (
          <div className="space-y-4">
            {filteredBookings.length === 0 ? (
              <div className="bg-white border border-[#E2E5E2] p-12 text-center">
                <p className="font-serif text-xl text-[#121614] mb-1">No bookings in this view</p>
                <p className="text-xs text-[#525C57]">
                  Traveler booking requests will appear here in real time.
                </p>
              </div>
            ) : (
              filteredBookings.map((bk) => (
                <div
                  key={bk.id}
                  className="bg-white border border-[#E2E5E2] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-5 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#525C57]">
                      <span
                        className={
                          bk.status === 'confirmed'
                            ? 'text-[#115E46] font-semibold'
                            : bk.status === 'cancelled'
                            ? 'text-[#9F2A2A] font-semibold'
                            : 'text-[#9A5B13] font-semibold'
                        }
                      >
                        {bk.status.toUpperCase()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{bk.id}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#121614]">
                      {bk.travelerName}
                    </h3>
                    <p className="text-xs text-[#3C4540]">
                      {bk.travelerEmail} · {bk.travelerPhone}
                      {bk.instagramHandle ? ` · ${bk.instagramHandle}` : ''}
                    </p>
                    {bk.notes && (
                      <p className="text-xs text-[#525C57] pt-1">
                        <strong className="text-[#121614]">Traveler note:</strong> {bk.notes}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-3 space-y-1 text-xs text-[#3C4540]">
                    <p className="font-semibold text-sm text-[#121614]">{bk.tourTitle}</p>
                    <p className="font-mono tabular-nums">Departure: {bk.tourStartDate}</p>
                    <p className="font-mono tabular-nums">
                      {bk.guestsCount} {bk.guestsCount === 1 ? 'Seat' : 'Seats'} ·{' '}
                      <strong className="text-[#121614]">{formatInr(bk.totalPriceInr)}</strong>
                    </p>
                  </div>

                  <div className="lg:col-span-4 space-y-3">
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.notesMax}
                      value={adminNoteDrafts[bk.id] ?? bk.adminNotes ?? ''}
                      onChange={(e) =>
                        setAdminNoteDrafts({ ...adminNoteDrafts, [bk.id]: e.target.value })
                      }
                      placeholder="Add coordination note for traveler (pickup time, WhatsApp group)..."
                      className="w-full px-3 py-2 text-xs border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {bk.status !== 'confirmed' && (
                        <button
                          type="button"
                          disabled={actionBusyId === bk.id}
                          onClick={() => handleBookingDecision(bk, 'confirmed')}
                          className="px-4 py-2 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Confirm &amp; Lock Seats</span>
                        </button>
                      )}
                      {bk.status !== 'cancelled' && (
                        <button
                          type="button"
                          disabled={actionBusyId === bk.id}
                          onClick={() => handleBookingDecision(bk, 'cancelled')}
                          className="px-4 py-2 text-xs font-semibold border border-[#DCE0DC] text-[#9F2A2A] hover:bg-[#FEF2F2] disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                      {bk.status === 'confirmed' && (
                        <button
                          type="button"
                          disabled={actionBusyId === bk.id}
                          onClick={() => handleBookingDecision(bk, 'confirmed')}
                          className="px-4 py-2 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1] disabled:opacity-50"
                        >
                          Save Note
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        {/* TAB 3: CONTACT INQUIRIES MANAGEMENT */}
        {activeTab === 'contacts' && (
          <div className="space-y-4">
            {contactsError && (
              <div className="bg-[#FEF2F2] border border-[#FECACA] p-5 text-xs text-[#9F2A2A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-semibold mb-1">
                    Firestore /contacts collection requires updated rules
                  </p>
                  <p>
                    Publish the updated <code className="font-mono">firestore.rules</code> in Firebase Console for project <code className="font-mono">level-bulwark-g4cnq</code> ({contactsError}).
                  </p>
                </div>
                <a
                  href="https://console.firebase.google.com/project/level-bulwark-g4cnq/firestore/rules"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-xs font-semibold bg-[#9F2A2A] text-white whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                >
                  <span>Open Firestore Rules</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {filteredContacts.length === 0 ? (
              <div className="bg-white border border-[#E2E5E2] p-12 text-center">
                <p className="font-serif text-xl text-[#121614] mb-1">
                  No contact inquiries in this view
                </p>
                <p className="text-xs text-[#525C57]">
                  Messages submitted from the Contact page will appear here in real time.
                </p>
              </div>
            ) : (
              filteredContacts.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white border border-[#E2E5E2] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#525C57]">
                      <span
                        className={
                          inq.status === 'resolved'
                            ? 'text-[#115E46] font-semibold'
                            : inq.status === 'in_progress'
                            ? 'text-[#9A5B13] font-semibold'
                            : 'text-[#121614] font-semibold'
                        }
                      >
                        {inq.status.replace('_', ' ').toUpperCase()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{inq.id}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#121614]">{inq.name}</h3>
                    <p className="text-xs text-[#3C4540]">
                      {inq.email}
                      {inq.phone ? ` · ${inq.phone}` : ''}
                      {inq.instagramHandle ? ` · ${inq.instagramHandle}` : ''}
                    </p>
                  </div>

                  <div className="lg:col-span-4 space-y-1.5 text-xs text-[#3C4540]">
                    <p className="font-semibold text-sm text-[#121614]">{inq.topic}</p>
                    <p className="text-xs text-[#525C57] leading-relaxed whitespace-pre-line">
                      {inq.message}
                    </p>
                  </div>

                  <div className="lg:col-span-4 space-y-3">
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.notesMax}
                      value={contactNoteDrafts[inq.id] ?? inq.adminNotes ?? ''}
                      onChange={(e) =>
                        setContactNoteDrafts({ ...contactNoteDrafts, [inq.id]: e.target.value })
                      }
                      placeholder="Add internal follow-up note..."
                      className="w-full px-3 py-2 text-xs border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {inq.status !== 'in_progress' && inq.status !== 'resolved' && (
                        <button
                          type="button"
                          disabled={actionBusyId === inq.id}
                          onClick={() => handleContactUpdate(inq, 'in_progress')}
                          className="px-3.5 py-2 text-xs font-semibold border border-[#DCE0DC] text-[#9A5B13] hover:bg-[#FFFBEB] disabled:opacity-50"
                        >
                          Mark In Progress
                        </button>
                      )}
                      {inq.status !== 'resolved' && (
                        <button
                          type="button"
                          disabled={actionBusyId === inq.id}
                          onClick={() => handleContactUpdate(inq, 'resolved')}
                          className="px-4 py-2 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={actionBusyId === inq.id}
                        onClick={() => handleContactUpdate(inq, inq.status)}
                        className="px-3.5 py-2 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1] disabled:opacity-50"
                      >
                        Save Note
                      </button>

                      {confirmDeleteContactId === inq.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={actionBusyId === inq.id}
                            onClick={() => handleDeleteContact(inq.id)}
                            className="px-3 py-2 text-xs font-semibold bg-[#9F2A2A] text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteContactId(null)}
                            className="px-2 py-2 text-xs text-[#525C57]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteContactId(inq.id)}
                          aria-label={`Delete inquiry from ${inq.name}`}
                          className="p-2 text-[#7A847E] hover:text-[#9F2A2A]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
