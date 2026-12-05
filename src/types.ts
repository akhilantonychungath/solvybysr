import type { Timestamp } from 'firebase/firestore';

export type TourCategory = 'group_tour' | 'stranger_trip';
export type TourStatus = 'open' | 'filling_fast' | 'sold_out' | 'archived';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';
export type ContactStatus = 'new' | 'in_progress' | 'resolved';
export type AppView = 'home' | 'trips' | 'about' | 'contact' | 'bookings' | 'admin' | 'login';

export interface Tour {
  id: string;
  title: string;
  category: TourCategory;
  destination: string;
  departureCity: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  durationLabel: string;
  priceInr: number;
  maxSpots: number;
  spotsBooked: number;
  imageUrl: string;
  summary: string;
  highlights: string[];
  inclusions: string[];
  status: TourStatus;
  featured: boolean;
  isPublished: boolean;
  createdBy: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  isStarterPreview?: boolean;
}

export interface TourFormData {
  title: string;
  category: TourCategory;
  destination: string;
  departureCity: string;
  startDate: string;
  endDate: string;
  durationLabel: string;
  priceInr: number;
  maxSpots: number;
  spotsBooked: number;
  imageUrl: string;
  summary: string;
  highlights: string[];
  inclusions: string[];
  status: TourStatus;
  featured: boolean;
  isPublished: boolean;
}

export interface Booking {
  id: string;
  tourId: string;
  tourTitle: string;
  tourStartDate: string;
  tourCategory: TourCategory;
  userId: string;
  travelerName: string;
  travelerEmail: string;
  travelerPhone: string;
  instagramHandle?: string;
  guestsCount: number;
  totalPriceInr: number;
  notes?: string;
  adminNotes?: string;
  status: BookingStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  instagramHandle?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  instagramHandle?: string;
  topic: string;
  message: string;
  userId?: string;
  adminNotes?: string;
  status: ContactStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export const ADMIN_EMAIL = 'akhilantonychungath@gmail.com';
export const ADMIN_USERNAME = 'suryaadmin';
export const ADMIN_ALIAS_EMAIL = 'suryaadmin@travelwithsolvya.com';

export function resolveAdminLoginEmail(identifier: string): string {
  const cleaned = identifier.trim().toLowerCase();
  if (cleaned === ADMIN_USERNAME) {
    return ADMIN_ALIAS_EMAIL;
  }
  return identifier.trim();
}

// Verbatim validation boundaries synchronized with firebase-blueprint.json & firestore.rules
export const FIELD_LIMITS = {
  tourTitleMin: 3,
  tourTitleMax: 120,
  destinationMin: 2,
  destinationMax: 100,
  departureCityMin: 2,
  departureCityMax: 80,
  durationMin: 2,
  durationMax: 40,
  priceMin: 500,
  priceMax: 500000,
  maxSpotsMin: 1,
  maxSpotsMax: 200,
  imageUrlMax: 500,
  summaryMin: 10,
  summaryMax: 600,
  highlightsMaxItems: 8,
  inclusionsMaxItems: 10,
  arrayItemMax: 180,
  travelerNameMin: 2,
  travelerNameMax: 100,
  travelerEmailMax: 160,
  travelerPhoneMin: 7,
  travelerPhoneMax: 24,
  instagramMax: 60,
  notesMax: 500,
  guestsMin: 1,
  guestsMax: 10,
  contactNameMin: 2,
  contactNameMax: 100,
  contactEmailMax: 160,
  contactPhoneMax: 24,
  contactTopicMin: 2,
  contactTopicMax: 80,
  contactMessageMin: 10,
  contactMessageMax: 1500,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  idPattern: /^[a-zA-Z0-9_-]+$/,
} as const;

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateRange(startDate: string, endDate: string): string {
  try {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    const startStr = start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    const endStr = end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    return `${startStr} – ${endStr}`;
  } catch {
    return `${startDate} – ${endDate}`;
  }
}

export function sanitizeSlugId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'solvya-trip'}-${suffix}`;
}
