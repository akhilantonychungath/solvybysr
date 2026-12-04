# Security Specification — Travel with Solvya Firestore Rules

## 1. Data Invariants

1. **Public Catalog vs Admin Authoring (`/tours/{tourId}`)**:
   - Only published tours (`isPublished == true`) can be read or listed by unauthenticated visitors and non-admin travelers.
   - Only verified admins (`akhilantonychungath@gmail.com` with `email_verified == true`, or listed in `/admins/{uid}`) may create, update, or delete tour documents.
   - Tour fields must strictly satisfy schema types, enum sets (`group_tour`, `stranger_trip`; `open`, `filling_fast`, `sold_out`, `archived`), bounded arrays (`highlights.size() <= 8`, `inclusions.size() <= 10`), numeric boundaries (`spotsBooked <= maxSpots`), and server timestamps (`request.time`).
2. **Booking Integrity & PII Isolation (`/bookings/{bookingId}`)**:
   - A booking cannot exist without referencing an existing `/tours/{tourId}` whose status is `open` or `filling_fast`.
   - Travelers can only create bookings for themselves (`userId == request.auth.uid`) with initial `status == 'pending'` and `email_verified == true`.
   - Booking documents contain traveler PII (`travelerEmail`, `travelerPhone`) and are strictly readable only by the owning traveler (`resource.data.userId == request.auth.uid`) or verified admin.
   - Travelers can only perform a single update action on their own booking: cancelling a non-cancelled booking (`status` -> `'cancelled'` and `updatedAt == request.time`). Once cancelled, non-admins cannot re-open it (terminal state lock).
   - Only verified admins can confirm bookings, add `adminNotes`, or delete bookings.
3. **User Profile PII Isolation & Anti-Privilege Escalation (`/users/{userId}`)**:
   - Users can only read/write their own profile document (`request.auth.uid == userId`).
   - Users cannot list the `/users` collection; no `role` or `isAdmin` field is permitted in `/users/{userId}` payloads.
4. **Admin Registry (`/admins/{adminId}`)**:
   - Only the verified bootstrap admin (`akhilantonychungath@gmail.com`, `email_verified == true`) may create or revoke admin records.
5. **Contact Inquiries (`/contacts/{contactId}`)**:
   - Visitors and signed-in travelers may create validated inquiries with initial `status == 'new'`, no `adminNotes`, and server timestamps (`request.time`).
   - Inquiry PII (`email`, `phone`, `message`) is strictly readable, updatable (`status`, `adminNotes`, `updatedAt`), and deletable only by verified admins (`akhilantonychungath@gmail.com` or `/admins/{uid}`).

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Malicious Payload / Operation | Expected Result |
|---|---|---|---|---|
| 1 | Non-admin tour creation | `/tours/fake-trip` | Authenticated non-admin creates a valid Tour document | `PERMISSION_DENIED` |
| 2 | Shadow field injection on tour | `/tours/munnar-trip` | Admin creates tour with extra field `{ isOfficialVerified: true }` | `PERMISSION_DENIED` |
| 3 | Unverified email admin spoof | `/tours/spoof-trip` | Token with `email: 'akhilantonychungath@gmail.com'` and `email_verified: false` | `PERMISSION_DENIED` |
| 4 | Orphaned booking creation | `/bookings/b1` | User creates booking referencing non-existent `tourId: 'ghost-tour'` | `PERMISSION_DENIED` |
| 5 | Booking a sold-out tour | `/bookings/b2` | User creates booking referencing a tour with `status: 'sold_out'` | `PERMISSION_DENIED` |
| 6 | Identity spoofing on booking | `/bookings/b3` | User A creates booking with `userId: 'user-B'` | `PERMISSION_DENIED` |
| 7 | Auto-confirm booking bypass | `/bookings/b4` | Non-admin creates booking with `status: 'confirmed'` instead of `'pending'` | `PERMISSION_DENIED` |
| 8 | Cross-user PII read | `/bookings/user-b-booking` | User A calls `get` or `list` on User B's booking | `PERMISSION_DENIED` |
| 9 | Value poisoning on booking update | `/bookings/user-a-booking` | User A updates `totalPriceInr: 1` or `adminNotes: 'paid'` | `PERMISSION_DENIED` |
| 10 | Terminal state bypass | `/bookings/cancelled-booking` | User A tries to change a `'cancelled'` booking back to `'pending'` | `PERMISSION_DENIED` |
| 11 | Self-assigned admin role in profile | `/users/user-a` | User A creates/updates profile with `{ role: 'admin', isAdmin: true }` | `PERMISSION_DENIED` |
| 12 | Resource / ID poisoning | `/bookings/<200-char-invalid-id>` | User A creates booking with invalid ID characters or 50KB `notes` string | `PERMISSION_DENIED` |
