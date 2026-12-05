/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  completeRedirectSignIn,
  db,
  handleFirestoreError,
  OperationType,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import { STARTER_TOURS } from './data/starterTours';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { TourCatalogSection } from './components/TourCatalogSection';
import { AboutSuryaPage } from './components/AboutSuryaPage';
import { ContactPage } from './components/ContactPage';
import { AuthPortalPage } from './components/AuthPortalPage';
import { UserBookingsPage } from './components/UserBookingsPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { BookingModal } from './components/BookingModal';
import { Footer } from './components/Footer';
import {
  ADMIN_EMAIL,
  resolveAdminLoginEmail,
  type AppView,
  type Booking,
  type ContactInquiry,
  type Tour,
  type UserProfile,
} from './types';

function SolvyaAppContent() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [liveTours, setLiveTours] = useState<Tour[]>([]);
  const [toursLoading, setToursLoading] = useState(true);

  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [adminBookings, setAdminBookings] = useState<Booking[]>([]);
  const [adminContacts, setAdminContacts] = useState<ContactInquiry[]>([]);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isDelegatedAdmin, setIsDelegatedAdmin] = useState(false);
  const [bookingModalTour, setBookingModalTour] = useState<Tour | null>(null);
  const autoSeededRef = useRef(false);

  const isBootstrapAdmin = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
  const isAdmin = isBootstrapAdmin || isDelegatedAdmin;

  // 1. Firebase Auth state listener (+ redirect fallback completion)
  useEffect(() => {
    void completeRedirectSignIn().catch((err) => {
      console.error('Redirect sign-in error:', err);
    });
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsDelegatedAdmin(false);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 1b. Check delegated /admins/{uid} authorization record
  useEffect(() => {
    if (!authReady || !user || isBootstrapAdmin) {
      setIsDelegatedAdmin(false);
      return;
    }

    const unsubAdminDoc = onSnapshot(
      doc(db, 'admins', user.uid),
      (snap) => {
        setIsDelegatedAdmin(snap.exists());
      },
      () => {
        setIsDelegatedAdmin(false);
      }
    );

    return () => unsubAdminDoc();
  }, [authReady, user, isBootstrapAdmin]);

  // 2. Real-time Firestore Tours Catalog listener
  useEffect(() => {
    if (!authReady) return;
    setToursLoading(true);

    const toursRef = collection(db, 'tours');
    // Public visitors query published tours only (matches firestore.rules allow list);
    // Verified bootstrap admin queries all tours including drafts/archived.
    const toursQuery = isAdmin ? toursRef : query(toursRef, where('isPublished', '==', true));

    const unsub = onSnapshot(
      toursQuery,
      (snapshot) => {
        const docs: Tour[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Tour, 'id'>),
          isStarterPreview: false,
        }));
        setLiveTours(docs);
        setToursLoading(false);
      },
      (error) => {
        setToursLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'tours');
      }
    );

    return () => unsub();
  }, [authReady, isAdmin]);

  // Seed starter Solvya tours into Firestore (callable by Admin + auto-run once when Admin logs into an empty DB)
  const seedStarterTours = useCallback(async () => {
    if (!user || !isAdmin) return;
    const batch = writeBatch(db);
    for (const starter of STARTER_TOURS) {
      const { id, isStarterPreview: _preview, ...fields } = starter;
      batch.set(doc(db, 'tours', id), {
        ...fields,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tours');
    }
  }, [user, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin && !toursLoading && liveTours.length === 0 && !autoSeededRef.current) {
      autoSeededRef.current = true;
      void seedStarterTours();
    }
  }, [authReady, isAdmin, toursLoading, liveTours.length, seedStarterTours]);

  // 3. Authenticated User Profile & User Bookings listeners
  useEffect(() => {
    if (!authReady || !user) {
      setUserProfile(null);
      setUserBookings([]);
      setAdminBookings([]);
      setAdminContacts([]);
      setContactsError(null);
      return;
    }

    setBookingsLoading(true);

    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        } else {
          setUserProfile(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      }
    );

    const myBookingsQuery = query(collection(db, 'bookings'), where('userId', '==', user.uid));
    const unsubUserBookings = onSnapshot(
      myBookingsQuery,
      (snapshot) => {
        const list: Booking[] = snapshot.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() ?? 0;
            const tb = b.createdAt?.toMillis?.() ?? 0;
            return tb - ta;
          });
        setUserBookings(list);
        setBookingsLoading(false);
      },
      (error) => {
        setBookingsLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'bookings');
      }
    );

    let unsubAdminBookings: (() => void) | undefined;
    let unsubAdminContacts: (() => void) | undefined;
    if (isAdmin) {
      unsubAdminBookings = onSnapshot(
        collection(db, 'bookings'),
        (snapshot) => {
          const list: Booking[] = snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) }))
            .sort((a, b) => {
              const ta = a.createdAt?.toMillis?.() ?? 0;
              const tb = b.createdAt?.toMillis?.() ?? 0;
              return tb - ta;
            });
          setAdminBookings(list);
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, 'bookings');
        }
      );

      unsubAdminContacts = onSnapshot(
        collection(db, 'contacts'),
        (snapshot) => {
          const list: ContactInquiry[] = snapshot.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactInquiry, 'id'>) }))
            .sort((a, b) => {
              const ta = a.createdAt?.toMillis?.() ?? 0;
              const tb = b.createdAt?.toMillis?.() ?? 0;
              return tb - ta;
            });
          setAdminContacts(list);
          setContactsError(null);
        },
        (error) => {
          console.error('Contacts listener error:', error);
          setContactsError(
            error instanceof Error
              ? error.message
              : 'Unable to load /contacts from Firestore. Publish the updated firestore.rules in Firebase Console.'
          );
        }
      );
    } else {
      setAdminBookings([]);
      setAdminContacts([]);
      setContactsError(null);
    }

    return () => {
      unsubProfile();
      unsubUserBookings();
      if (unsubAdminBookings) unsubAdminBookings();
      if (unsubAdminContacts) unsubAdminContacts();
    };
  }, [authReady, user, isAdmin]);

  // Display live Firestore tours whenever available; fall back to curated starter showcase while DB is unseeded
  const displayTours: Tour[] = useMemo(() => {
    if (liveTours.length > 0) return liveTours;
    return STARTER_TOURS;
  }, [liveTours]);

  const handleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleAdminIdSignIn = async (identifier: string, password: string) => {
    const mappedEmail = resolveAdminLoginEmail(identifier);
    await signInWithEmail(mappedEmail, password);
  };

  const handleSignOut = async () => {
    await signOutUser();
    if (activeView === 'admin' || activeView === 'bookings') {
      setActiveView('home');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FAFAFA] text-[#121614]">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        user={user}
        isAdmin={isAdmin}
        onOpenAuth={() => setActiveView('login')}
      />

      <main className="flex-1 w-full">
        {activeView === 'home' && (
          <HomePage
            tours={displayTours}
            loading={toursLoading}
            isAdmin={isAdmin}
            onSelectBook={(tour) => setBookingModalTour(tour)}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'trips' && (
          <div className="w-full">
            <div className="w-full bg-[#0D1110] text-white py-14 lg:py-20">
              <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14">
                <p className="text-xs font-medium tracking-wider text-[#D8C298] mb-3">
                  @travel_with_solvya · Live Departure Calendar
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white max-w-3xl">
                  Upcoming Group Tours &amp; Stranger Trips
                </h1>
                <p className="mt-4 text-base text-white/75 max-w-2xl leading-relaxed">
                  Filter by Stranger Trips or Group Tours, inspect highlights and inclusions, and reserve your seats online in minutes.
                </p>
              </div>
            </div>
            <TourCatalogSection
              tours={displayTours}
              loading={toursLoading}
              onSelectBook={(tour) => setBookingModalTour(tour)}
              showHeader={false}
              isAdmin={isAdmin}
              onOpenAdmin={() => setActiveView('admin')}
            />
          </div>
        )}

        {activeView === 'about' && <AboutSuryaPage onNavigate={setActiveView} />}

        {activeView === 'contact' && (
          <ContactPage user={user} userProfile={userProfile} onNavigate={setActiveView} />
        )}

        {activeView === 'login' && (
          <AuthPortalPage
            user={user}
            isAdmin={isAdmin}
            onSignIn={handleSignIn}
            onAdminIdSignIn={handleAdminIdSignIn}
            onSignOut={handleSignOut}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'bookings' && (
          <UserBookingsPage
            user={user}
            userProfile={userProfile}
            bookings={userBookings}
            loading={bookingsLoading}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'admin' && (
          <AdminDashboardPage
            user={user}
            isAdmin={isAdmin}
            isBootstrapAdmin={isBootstrapAdmin}
            tours={displayTours}
            liveToursCount={liveTours.length}
            bookings={adminBookings}
            contacts={adminContacts}
            contactsError={contactsError}
            onSignIn={handleSignIn}
            onAdminIdSignIn={handleAdminIdSignIn}
            onSignOut={handleSignOut}
            onSeedStarterTours={seedStarterTours}
            onNavigate={setActiveView}
          />
        )}
      </main>

      <Footer onNavigate={setActiveView} />

      <BookingModal
        tour={bookingModalTour}
        user={user}
        userProfile={userProfile}
        isAdmin={isAdmin}
        onClose={() => setBookingModalTour(null)}
        onSignIn={handleSignIn}
        onBookingComplete={() => setActiveView('bookings')}
        onSeedStarterTours={seedStarterTours}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SolvyaAppContent />
    </ErrorBoundary>
  );
}
