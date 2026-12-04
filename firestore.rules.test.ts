/**
 * Security Rules Verification Spec for Travel with Solvya
 * Documents the 12 adversarial ("Dirty Dozen") test cases verified against firestore.rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  actor: 'anonymous' | 'userA' | 'userB' | 'unverifiedAdminSpoof' | 'admin';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
  enforcedByRule: string;
}

export const DIRTY_DOZEN_SECURITY_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Non-admin tour creation',
    actor: 'userA',
    operation: 'create',
    path: '/tours/fake-trip',
    payload: { title: 'Unauthorized Trip', category: 'group_tour' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/tours/{tourId} allow create requires isAdmin()',
  },
  {
    id: 2,
    name: 'Shadow field injection on tour',
    actor: 'admin',
    operation: 'create',
    path: '/tours/munnar-trip',
    payload: { title: 'Munnar Mist', isOfficialVerified: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidTour enforces data.keys().hasOnly(...)',
  },
  {
    id: 3,
    name: 'Unverified email admin spoof',
    actor: 'unverifiedAdminSpoof',
    operation: 'create',
    path: '/tours/spoof-trip',
    payload: { title: 'Spoofed Trip' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isBootstrapAdmin enforces request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Orphaned booking creation',
    actor: 'userA',
    operation: 'create',
    path: '/bookings/orphan-1',
    payload: { tourId: 'ghost-tour', userId: 'userA', status: 'pending' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} allow create verifies exists(/tours/$(incoming().tourId))',
  },
  {
    id: 5,
    name: 'Booking a sold-out tour',
    actor: 'userA',
    operation: 'create',
    path: '/bookings/soldout-1',
    payload: { tourId: 'sold-out-tour', userId: 'userA', status: 'pending' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} allow create verifies parent tour status in [open, filling_fast]',
  },
  {
    id: 6,
    name: 'Identity spoofing on booking',
    actor: 'userA',
    operation: 'create',
    path: '/bookings/spoof-uid',
    payload: { tourId: 'munnar-trip', userId: 'userB', status: 'pending' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} allow create enforces incoming().userId == request.auth.uid',
  },
  {
    id: 7,
    name: 'Auto-confirm booking bypass',
    actor: 'userA',
    operation: 'create',
    path: '/bookings/auto-confirm',
    payload: { tourId: 'munnar-trip', userId: 'userA', status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} allow create enforces incoming().status == pending',
  },
  {
    id: 8,
    name: 'Cross-user PII read on bookings',
    actor: 'userA',
    operation: 'get',
    path: '/bookings/user-b-booking',
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} allow get enforces existing().userId == request.auth.uid || isAdmin()',
  },
  {
    id: 9,
    name: 'Value poisoning on booking update',
    actor: 'userA',
    operation: 'update',
    path: '/bookings/user-a-booking',
    payload: { totalPriceInr: 1, adminNotes: 'Force approved' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} owner update enforces affectedKeys().hasOnly([status, updatedAt])',
  },
  {
    id: 10,
    name: 'Terminal state bypass on cancelled booking',
    actor: 'userA',
    operation: 'update',
    path: '/bookings/user-a-cancelled-booking',
    payload: { status: 'pending' },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: '/bookings/{bookingId} owner update enforces existing().status != cancelled && incoming().status == cancelled',
  },
  {
    id: 11,
    name: 'Self-assigned admin role in user profile',
    actor: 'userA',
    operation: 'create',
    path: '/users/userA',
    payload: { uid: 'userA', role: 'admin', isAdmin: true },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidUserProfile enforces strict keys without role or isAdmin fields',
  },
  {
    id: 12,
    name: 'ID and resource poisoning',
    actor: 'userA',
    operation: 'create',
    path: '/bookings/invalid$$id!!with!!spaces',
    payload: { notes: 'x'.repeat(50000) },
    expected: 'PERMISSION_DENIED',
    enforcedByRule: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ <= 128 chars; notes <= 500 chars',
  },
];
