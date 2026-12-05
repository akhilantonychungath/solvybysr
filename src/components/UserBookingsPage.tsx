import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, LogOut, Save, Users } from 'lucide-react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, formatAuthError, handleFirestoreError, OperationType } from '../firebase';
import {
  FIELD_LIMITS,
  formatInr,
  type AppView,
  type Booking,
  type UserProfile,
} from '../types';

interface UserBookingsPageProps {
  user: User | null;
  userProfile: UserProfile | null;
  bookings: Booking[];
  loading: boolean;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: AppView) => void;
}

const BOOKING_STATUS_LABEL: Record<Booking['status'], string> = {
  pending: 'Pending Confirmation',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
};

export function UserBookingsPage({
  user,
  userProfile,
  bookings,
  loading,
  onSignIn,
  onSignOut,
  onNavigate,
}: UserBookingsPageProps) {
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setDisplayName(userProfile?.displayName || user.displayName || '');
      setPhone(userProfile?.phone || '');
      setInstagramHandle(userProfile?.instagramHandle || '');
    }
  }, [user, userProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setFeedbackError(null);
    setSavingProfile(true);
    setProfileSaved(false);

    const cleanName = (displayName.trim() || user.displayName || 'Traveler').slice(
      0,
      FIELD_LIMITS.travelerNameMax
    );
    const cleanPhone = phone.trim().slice(0, FIELD_LIMITS.travelerPhoneMax);
    const cleanIg = instagramHandle.trim().slice(0, FIELD_LIMITS.instagramMax);

    try {
      const ref = doc(db, 'users', user.uid);
      if (userProfile) {
        await updateDoc(ref, {
          displayName: cleanName,
          phone: cleanPhone,
          instagramHandle: cleanIg,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          uid: user.uid,
          displayName: cleanName,
          email: user.email,
          phone: cleanPhone,
          instagramHandle: cleanIg,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
      } catch {
        setFeedbackError('Could not update your traveler profile. Please try again.');
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    setFeedbackError(null);
    setCancellingId(bookingId);
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setConfirmCancelId(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
      } catch {
        setFeedbackError('Could not cancel this booking. Please refresh and try again.');
      }
    } finally {
      setCancellingId(null);
    }
  };

  if (!user) {
    return (
      <section className="w-full min-h-[75vh] bg-[#FAFAFA] py-20">
        <div className="max-w-xl mx-auto px-5 text-center">
          <p className="text-xs font-medium tracking-wider text-[#115E46] mb-3">
            Traveler Portal
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#121614] mb-4">
            Sign in to view your bookings
          </h1>
          <p className="text-sm text-[#525C57] leading-relaxed mb-8">
            Access your Group Tour and Stranger Trip reservations, track confirmation status from Solvya LLP, and save your WhatsApp contact preferences.
          </p>
          {feedbackError && (
            <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#9F2A2A] text-left">
              {feedbackError}
            </div>
          )}
          <button
            type="button"
            disabled={signingIn}
            onClick={async () => {
              setFeedbackError(null);
              setSigningIn(true);
              try {
                await onSignIn();
              } catch (err) {
                setFeedbackError(formatAuthError(err));
              } finally {
                setSigningIn(false);
              }
            }}
            className="px-7 py-3.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors disabled:opacity-50"
          >
            {signingIn ? 'Connecting Google Account...' : 'Sign In with Google'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full min-h-[80vh] bg-[#FAFAFA] py-14 lg:py-20">
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2E5E2] mb-10">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#115E46] mb-2">
              Traveler Dashboard · {user.email}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#121614]">
              My Bookings &amp; Traveler Profile
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('trips')}
              className="px-5 py-2.5 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors"
            >
              Book Another Trip
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2.5 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1] transition-colors inline-flex items-center gap-2"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {feedbackError && (
          <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#9F2A2A]">
            {feedbackError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 8 Cols: Booking History */}
          <div className="lg:col-span-8 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#121614]">
              Your Reservations ({bookings.length})
            </h2>

            {loading ? (
              <div className="bg-white border border-[#E2E5E2] p-8 animate-pulse space-y-3">
                <div className="h-5 w-48 bg-[#EAECE9]" />
                <div className="h-4 w-72 bg-[#EAECE9]" />
              </div>
            ) : bookings.length === 0 ? (
              <div className="bg-white border border-[#E2E5E2] p-12 text-center">
                <p className="font-serif text-xl text-[#121614] mb-2">No trip bookings yet</p>
                <p className="text-sm text-[#525C57] mb-6">
                  Explore our upcoming Group Tours and Stranger Trips to reserve your first seat.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('trips')}
                  className="px-6 py-3 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors"
                >
                  Explore Upcoming Trips
                </button>
              </div>
            ) : (
              bookings.map((bk) => (
                <article
                  key={bk.id}
                  className="bg-white border border-[#E2E5E2] p-6 sm:p-7 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#ECEEED]">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#525C57] mb-1.5">
                        <span
                          className={
                            bk.status === 'confirmed'
                              ? 'text-[#115E46] font-semibold'
                              : bk.status === 'cancelled'
                              ? 'text-[#9F2A2A] font-semibold'
                              : 'text-[#9A5B13] font-semibold'
                          }
                        >
                          {BOOKING_STATUS_LABEL[bk.status]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{bk.tourCategory === 'stranger_trip' ? 'Stranger Trip' : 'Group Tour'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{bk.id}</span>
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#121614]">
                        {bk.tourTitle}
                      </h3>
                    </div>
                    <p className="font-mono text-lg font-semibold tabular-nums text-[#121614] shrink-0">
                      {formatInr(bk.totalPriceInr)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#4A534E]">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#115E46]" />
                      <span className="font-mono tabular-nums">Starts {bk.tourStartDate}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-[#115E46]" />
                      <span className="tabular-nums">
                        {bk.guestsCount} {bk.guestsCount === 1 ? 'Seat' : 'Seats'}
                      </span>
                    </div>
                    <div>
                      <span>Phone: {bk.travelerPhone}</span>
                    </div>
                  </div>

                  {bk.notes && (
                    <p className="text-xs text-[#525C57] bg-[#FAFAFA] border border-[#ECEEED] p-3">
                      <strong className="text-[#121614]">Your notes:</strong> {bk.notes}
                    </p>
                  )}

                  {bk.adminNotes && (
                    <p className="text-xs text-[#115E46] bg-[#F2F7F5] border border-[#CFE2DA] p-3">
                      <strong>Solvya Team Update:</strong> {bk.adminNotes}
                    </p>
                  )}

                  {bk.status !== 'cancelled' && (
                    <div className="pt-2 flex items-center justify-end gap-3">
                      {confirmCancelId === bk.id ? (
                        <>
                          <span className="text-xs text-[#9F2A2A]">Confirm cancellation?</span>
                          <button
                            type="button"
                            disabled={cancellingId === bk.id}
                            onClick={() => handleCancelBooking(bk.id)}
                            className="px-4 py-2 text-xs font-semibold bg-[#9F2A2A] text-white hover:bg-[#7F1D1D] transition-colors"
                          >
                            {cancellingId === bk.id ? 'Cancelling...' : 'Yes, Cancel Booking'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-4 py-2 text-xs font-semibold border border-[#DCE0DC] text-[#525C57]"
                          >
                            Keep Seat
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(bk.id)}
                          className="text-xs font-medium text-[#7A847E] hover:text-[#9F2A2A] underline underline-offset-4 transition-colors"
                        >
                          Cancel Reservation
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>

          {/* Right 4 Cols: Saved Traveler Profile */}
          <aside className="lg:col-span-4 bg-white border border-[#E2E5E2] p-6 sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-[#121614] mb-1">
              Traveler Details
            </h2>
            <p className="text-xs text-[#525C57] mb-6">
              Pre-fills your future Stranger Trip &amp; Group Tour booking forms.
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="prof-name" className="block text-xs font-semibold text-[#121614] mb-1.5">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.travelerNameMax}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>

              <div>
                <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#121614] mb-1.5">
                  WhatsApp Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  maxLength={FIELD_LIMITS.travelerPhoneMax}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>

              <div>
                <label htmlFor="prof-ig" className="block text-xs font-semibold text-[#121614] mb-1.5">
                  Instagram Handle
                </label>
                <input
                  id="prof-ig"
                  type="text"
                  placeholder="@handle"
                  maxLength={FIELD_LIMITS.instagramMax}
                  value={instagramHandle}
                  onChange={(e) => setInstagramHandle(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-3 px-4 text-xs font-semibold bg-[#121614] text-white hover:bg-[#115E46] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {profileSaved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Profile Saved</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{savingProfile ? 'Saving...' : 'Save Traveler Details'}</span>
                  </>
                )}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </section>
  );
}
