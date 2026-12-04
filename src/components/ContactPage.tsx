import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageSquare,
  Send,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { FIELD_LIMITS, type AppView, type UserProfile } from '../types';

interface ContactPageProps {
  user: User | null;
  userProfile: UserProfile | null;
  onNavigate: (view: AppView) => void;
}

const CONTACT_TOPICS = [
  'Group Tour / Stranger Trip Inquiry',
  'Private or Corporate Group Booking',
  'Brand & Boutique Resort Collaboration',
  'Grand Regalia Runway & Event Direction',
  'General Traveler Support',
] as const;

export function ContactPage({ user, userProfile, onNavigate }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagramHandle, setInstagramHandle] = useState('');
  const [topic, setTopic] = useState<string>(CONTACT_TOPICS[0]);
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || userProfile?.displayName || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
      setPhone((prev) => prev || userProfile?.phone || '');
      setInstagramHandle((prev) => prev || userProfile?.instagramHandle || '');
    }
  }, [user, userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = name.trim().slice(0, FIELD_LIMITS.contactNameMax);
    const cleanEmail = email.trim().slice(0, FIELD_LIMITS.contactEmailMax);
    const cleanPhone = phone.trim().slice(0, FIELD_LIMITS.contactPhoneMax);
    const cleanIg = instagramHandle.trim().slice(0, FIELD_LIMITS.instagramMax);
    const cleanTopic = topic.trim().slice(0, FIELD_LIMITS.contactTopicMax);
    const cleanMessage = message.trim().slice(0, FIELD_LIMITS.contactMessageMax);

    if (cleanName.length < FIELD_LIMITS.contactNameMin) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < FIELD_LIMITS.contactMessageMin) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    const contactId = `cnt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const payload: Record<string, unknown> = {
      name: cleanName,
      email: cleanEmail,
      topic: cleanTopic,
      message: cleanMessage,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (cleanPhone) payload.phone = cleanPhone;
    if (cleanIg) payload.instagramHandle = cleanIg;
    if (user?.uid) payload.userId = user.uid;

    try {
      await setDoc(doc(db, 'contacts', contactId), payload);
      setSubmittedRefId(contactId);
      setMessage('');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `contacts/${contactId}`);
      } catch {
        setErrorMsg(
          'Unable to send your inquiry right now. Please ensure Firestore rules for /contacts are published, or reach out via @travel_with_solvya on Instagram.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#FAFAFA]">
      {/* Dark Editorial Header */}
      <section className="w-full bg-[#0D1110] text-white py-14 lg:py-20 border-b border-white/10">
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14">
          <p className="text-xs font-medium tracking-wider text-[#D8C298] mb-3">
            @travel_with_solvya · Direct Concierge &amp; Collaborations
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white max-w-3xl leading-[1.08]">
            Get in Touch with Travel with Solvya
          </h1>
          <p className="mt-4 text-base text-white/75 max-w-2xl leading-relaxed">
            Questions about upcoming Stranger Trips, custom group departures out of Kochi, or creative collaborations with Solvya LLP and Grand Regalia Productions? Send us a message directly below.
          </p>
        </div>
      </section>

      {/* Main Split Grid: Channels + Live Firestore Contact Form */}
      <section className="w-full py-16 lg:py-24">
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-14 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Studio & Channel Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white border border-[#E2E5E2] p-7 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#115E46] mb-2">
                  Operations &amp; Studio Desk
                </p>
                <h2 className="font-serif text-2xl font-semibold text-[#121614]">
                  Solvya LLP · Kochi, Kerala
                </h2>
                <p className="mt-2 text-sm text-[#525C57] leading-relaxed">
                  Every inquiry submitted here is recorded directly in our Firebase Operations Console so the Solvya leadership team can follow up promptly via email or WhatsApp.
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-[#ECEEED] text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#115E46] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#121614]">Primary Hub</p>
                    <p className="text-[#525C57]">Kochi, Kerala, India</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Instagram className="w-4 h-4 text-[#115E46] mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold text-[#121614]">Official Instagram</p>
                    <div className="flex flex-col gap-1">
                      <a
                        href="https://www.instagram.com/travel_with_solvya/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#115E46] hover:underline"
                      >
                        <span>@travel_with_solvya</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href="https://www.instagram.com/surya_ravindranofficial/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#115E46] hover:underline"
                      >
                        <span>@surya_ravindranofficial</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageSquare className="w-4 h-4 text-[#115E46] mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#121614]">Response Window</p>
                    <p className="text-[#525C57]">
                      Typically within 24 hours for trip inquiries and collaborations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#121614] text-[#F5F5F2] p-7 sm:p-8 space-y-4">
              <p className="text-xs font-mono text-[#D8C298]">Ready to reserve a seat?</p>
              <h3 className="font-serif text-xl font-semibold text-white">
                Explore Live Departures
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                Browse open dates, transparent INR tariffs, and remaining seats across our curated Kerala and Himalayan departures.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('trips')}
                className="px-5 py-2.5 text-xs font-semibold bg-[#B8965A] text-[#0D1110] hover:bg-[#CCA96A] transition-colors inline-flex items-center gap-2"
              >
                <span>View Upcoming Trips</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Firestore Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#E2E5E2] p-7 sm:p-10">
            {submittedRefId ? (
              <div className="py-10 text-center max-w-md mx-auto space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#115E46] mx-auto" strokeWidth={1.6} />
                <p className="text-xs font-mono text-[#115E46]">
                  Inquiry Logged · Ref {submittedRefId}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#121614]">
                  Message Received
                </h2>
                <p className="text-sm text-[#525C57] leading-relaxed">
                  Thank you, <strong className="text-[#121614]">{name.trim()}</strong>. Your inquiry has been saved to our Firebase Console and our team will respond to <span className="font-mono text-[#121614]">{email.trim()}</span> shortly.
                </p>
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRefId(null)}
                    className="px-6 py-3 text-xs font-semibold bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors"
                  >
                    Send Another Inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('trips')}
                    className="px-6 py-3 text-xs font-semibold border border-[#DCE0DC] text-[#121614] hover:bg-[#F2F3F1] transition-colors"
                  >
                    Browse Trips
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="pb-6 mb-6 border-b border-[#E2E5E2] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#115E46] mb-1">
                      Inquiry Form · Connected to Firebase
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#121614]">
                      Send a Message
                    </h2>
                  </div>
                  <Mail className="w-6 h-6 text-[#115E46] shrink-0" strokeWidth={1.6} />
                </div>

                {errorMsg && (
                  <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] text-xs sm:text-sm text-[#9F2A2A]">
                    {errorMsg}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold text-[#121614] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.contactNameMax}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#121614] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={FIELD_LIMITS.contactEmailMax}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold text-[#121614] mb-1.5"
                      >
                        WhatsApp / Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        maxLength={FIELD_LIMITS.contactPhoneMax}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-instagram"
                        className="block text-xs font-semibold text-[#121614] mb-1.5"
                      >
                        Instagram Handle
                      </label>
                      <input
                        id="contact-instagram"
                        type="text"
                        maxLength={FIELD_LIMITS.instagramMax}
                        value={instagramHandle}
                        onChange={(e) => setInstagramHandle(e.target.value)}
                        placeholder="@yourhandle"
                        className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-xs font-semibold text-[#121614] mb-1.5"
                    >
                      Inquiry Topic *
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] bg-white focus:outline-none focus:border-[#115E46]"
                    >
                      {CONTACT_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[#121614]"
                      >
                        Message *
                      </label>
                      <span className="text-[11px] font-mono text-[#6B746F]">
                        {message.length}/{FIELD_LIMITS.contactMessageMax}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      maxLength={FIELD_LIMITS.contactMessageMax}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about the trip dates, group size, or collaboration you have in mind..."
                      className="w-full px-3.5 py-2.5 text-sm border border-[#DCE0DC] focus:outline-none focus:border-[#115E46]"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-xs text-[#6B746F]">
                      {user
                        ? `Signed in as ${user.email}`
                        : 'No account required to submit an inquiry.'}
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-7 py-3.5 text-xs font-semibold tracking-wide bg-[#115E46] text-white hover:bg-[#0C4735] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Sending to Firebase...' : 'Submit Inquiry'}</span>
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
