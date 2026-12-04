import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, X } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ADMIN_EMAIL,
  FIELD_LIMITS,
  formatDateRange,
  formatInr,
  type Tour,
  type UserProfile,
} from '../types';

interface BookingModalProps {
  tour: Tour | null;
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onBookingComplete: () => void;
  onSeedStarterTours?: () => Promise<void>;
}

export function BookingModal({
  tour,
  user,
  userProfile,
  isAdmin,
  onClose,
  onSignIn,
  onBookingComplete,
  onSeedStarterTours,
}: BookingModalProps) {
  const [travelerName, setTravelerName] = useState('');
  const [travelerEmail, setTravelerEmail] = useState('');
  const [travelerPhone, setTravelerPhone] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [guestsCount, setGuestsCount] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setTravelerName(userProfile?.displayName || user.displayName || '');
      setTravelerEmail(user.email || '');
      setTravelerPhone(userProfile?.phone || '');
      setInstagramHandle(userProfile?.instagramHandle || '');
    }
  }, [user, userProfile, tour]);

  if (!tour) return null;

  const remainingSeats = Math.max(0, tour.maxSpots - tour.spotsBooked);
  const maxSelectableGuests = Math.max(1, Math.min(FIELD_LIMITS.guestsMax, remainingSeats));
  const totalPrice = tour.priceInr * guestsCount;

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setAuthLoading(true);
    try {
      await onSignIn();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);

    if (tour.isStarterPreview) {
      setErrorMsg(
        `This trip is currently in preview mode. Admin (${ADMIN_EMAIL}) needs to activate live tours first.`
      );
      return;
    }

    const cleanName = travelerName.trim().slice(0, FIELD_LIMITS.travelerNameMax);
    const cleanEmail = travelerEmail.trim().slice(0, FIELD_LIMITS.travelerEmailMax);
    const cleanPhone = travelerPhone.trim().slice(0, FIELD_LIMITS.travelerPhoneMax);
    const cleanIg = instagramHandle.trim().slice(0, FIELD_LIMITS.instagramMax);
    const cleanNotes = notes.trim().slice(0, FIELD_LIMITS.notesMax);

    if (cleanName.length < FIELD_LIMITS.travelerNameMin) {
      setErrorMsg('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.length < FIELD_LIMITS.travelerPhoneMin) {
      setErrorMsg('Please enter a valid WhatsApp / phone number (at least 7 digits).');
      return;
    }
    if (guestsCount < 1 || guestsCount > maxSelectableGuests) {
      setErrorMsg(`Please select between 1 and ${maxSelectableGuests} seats.`);
      return;
    }

    setSubmitting(true);
    const bookingId = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const payload: Record<string, unknown> = {
      tourId: tour.id,
      tourTitle: tour.title.slice(0, FIELD_LIMITS.tourTitleMax),
      tourStartDate: tour.startDate,
      tourCategory: tour.category,
      userId: user.uid,
      travelerName: cleanName,
      travelerEmail: cleanEmail,
      travelerPhone: cleanPhone,
      guestsCount,
      totalPriceInr: totalPrice,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (cleanIg) payload.instagramHandle = cleanIg;
    if (cleanNotes) payload.notes = cleanNotes;

    try {
      await setDoc(doc(db, 'bookings', bookingId), payload);
      setSuccessId(bookingId);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `bookings/${bookingId}`);
      } catch {
        setErrorMsg(
          'Could not submit booking. Ensure the trip is still open and your Google email is verified.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white border border-[#E2E5E2] w-full max-w-xl my-auto max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 p-6 sm:p-7 border-b border-[#E2E5E2] bg-[#FAFAFA]">
          <div>
            <p className="text-xs font-medium text-[#115E46] mb-1">
              {tour.category === 'stranger_trip' ? 'Stranger Trip Reservation' : 'Group Tour Reservation'}
              <span aria-hidden="true" className="mx-2 text-[#A0A8A3]">·</span>
              <span className="font-mono tabular-nums">{formatDateRange(tour.startDate, tour.endDate)}</span>
            </p>
            <h2 id="booking-modal-title" className="font-serif text-2xl font-semibold text-[#121614]">
              {tour.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="w-9 h-9 flex items-center justify-center text-[#525C57] hover:text-[#121614] hover:bg-[#EFEFEF] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-7">
          {successId ? (
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#115E46] mx-auto" strokeWidth={1.6} />
              <h3 className="font-serif text-2xl font-semibold text-[#121614]">
                Seat Request Submitted
              </h3>
              <p className="text-sm text-[#525C57] leading-relaxed max-w-md mx-auto">
                Your booking request for <strong className="text-[#121614]">{tour.title}</strong> ({guestsCount}{' '}
                {guestsCount === 1 ? 'traveler' : 'travelers'} —{' '}
                <span className="font-mono tabular-nums">{formatInr(totalPrice)}</span>) is recorded as{' '}
                <strong className="text-[#115E46]">Pending Confirmation</strong>. Our Solvya team will coordinate with you via WhatsApp.
              </p>
              <p className="font-mono text-xs text-[#6B746F]">Reference ID: {successId}</p>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookingComplete();
                  }}
                  className="px-6 py-3 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors"
                >
                  View My Bookings
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1] transition-colors"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          ) : !user ? (
            <div className="py-6 text-center space-y-5">
              <Lock className="w-9 h-9 text-[#115E46] mx-auto" strokeWidth={1.6} />
              <div>
                <h3 className="font-serif text-2xl font-semibold text-[#121614] mb-2">
                  Sign in to reserve your seat
                </h3>
                <p className="text-sm text-[#525C57] max-w-md mx-auto leading-relaxed">
                  Traveler sign-in lets you submit booking requests, receive confirmation status updates, and manage upcoming trips securely.
                </p>
              </div>
              {errorMsg && (
                <p className="text-xs text-[#9F2A2A] bg-[#FEF2F2] border border-[#FECACA] p-3">
                  {errorMsg}
                </p>
              )}
              <button
                type="button"
                disabled={authLoading}
                onClick={handleGoogleSignIn}
                className="px-7 py-3.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors disabled:opacity-60"
              >
                {authLoading ? 'Connecting Google Account...' : 'Continue with Google'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {tour.isStarterPreview && (
                <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] space-y-2">
                  <p className="font-semibold">Live database catalog not initialized yet</p>
                  <p>
                    {isAdmin
                      ? 'Click below to publish these starter trips into Firestore so travelers can submit live bookings.'
                      : `An admin (${ADMIN_EMAIL}) must activate the live trip catalog in the Admin Console before bookings can be stored.`}
                  </p>
                  {isAdmin && onSeedStarterTours && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onSeedStarterTours();
                        onClose();
                      }}
                      className="mt-1 px-4 py-2 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735]"
                    >
                      Publish Starter Trips Now
                    </button>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#9F2A2A]">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.travelerNameMax}
                    value={travelerName}
                    onChange={(e) => setTravelerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label htmlFor="bk-phone" className="block text-xs font-semibold text-[#121614] mb-1.5">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    maxLength={FIELD_LIMITS.travelerPhoneMax}
                    value={travelerPhone}
                    onChange={(e) => setTravelerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-email" className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    required
                    maxLength={FIELD_LIMITS.travelerEmailMax}
                    value={travelerEmail}
                    onChange={(e) => setTravelerEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
                <div>
                  <label htmlFor="bk-ig" className="block text-xs font-semibold text-[#121614] mb-1.5">
                    Instagram Handle (Optional)
                  </label>
                  <input
                    id="bk-ig"
                    type="text"
                    placeholder="@yourhandle"
                    maxLength={FIELD_LIMITS.instagramMax}
                    value={instagramHandle}
                    onChange={(e) => setInstagramHandle(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bk-guests" className="block text-xs font-semibold text-[#121614] mb-1.5">
                  Number of Seats (Available: {remainingSeats})
                </label>
                <select
                  id="bk-guests"
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] bg-white focus:outline-none focus:border-[#115E46]"
                >
                  {Array.from({ length: maxSelectableGuests }, (_, idx) => idx + 1).map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Traveler' : 'Travelers'} — {formatInr(tour.priceInr * n)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bk-notes" className="block text-xs font-semibold text-[#121614] mb-1.5">
                  Preferences or Notes (Room sharing, dietary needs, pickup point)
                </label>
                <textarea
                  id="bk-notes"
                  rows={3}
                  maxLength={FIELD_LIMITS.notesMax}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional: solo female twin-share preference, vegetarian meals, Kochi pickup..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>

              {/* Price Summary Bar */}
              <div className="p-4 bg-[#F2F3F1] border border-[#E2E5E2] flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#525C57]">Estimated Trip Total</p>
                  <p className="text-[11px] text-[#6B746F]">
                    {guestsCount} × {formatInr(tour.priceInr)} per traveler
                  </p>
                </div>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#121614]">
                  {formatInr(totalPrice)}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-3 text-xs font-semibold border border-[#DCE0DC] text-[#525C57] hover:text-[#121614] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || tour.isStarterPreview}
                  className="px-7 py-3 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Submitting Request...' : 'Confirm Seat Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
