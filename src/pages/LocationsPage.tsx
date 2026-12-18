import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, Phone } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { apiFetch } from '../lib/api';
import type { ReservationRecord } from '../types';

interface SlotAvailability {
  time: string;
  tableAvailable: boolean;
  ceremonyAvailable: boolean;
  bookedGuests: number;
}

export const LocationsPage: React.FC = () => {
  const { siteContent, profile, notify } = useApp();
  const [searchParams] = useSearchParams();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [customerName, setCustomerName] = useState(profile?.fullName || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [reservationDate, setReservationDate] = useState(tomorrow);
  const [reservationTime, setReservationTime] = useState('14:30');
  const [guestCount, setGuestCount] = useState(2);
  const [reservationType, setReservationType] = useState<'table' | 'private_ceremony' | 'special_event'>(
    (searchParams.get('type') as 'table' | 'private_ceremony' | 'special_event') || 'table'
  );
  const [specialRequests, setSpecialRequests] = useState('');

  const [slots, setSlots] = useState<SlotAvailability[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<ReservationRecord | null>(null);

  useEffect(() => {
    if (profile) {
      if (!customerName) setCustomerName(profile.fullName);
      if (!customerEmail) setCustomerEmail(profile.email);
      if (!customerPhone) setCustomerPhone(profile.phone);
    }
  }, [profile, customerName, customerEmail, customerPhone]);

  useEffect(() => {
    apiFetch<{ slots: SlotAvailability[] }>(
      `/api/reservations/availability?date=${encodeURIComponent(reservationDate)}`
    )
      .then((res) => setSlots(res.slots || []))
      .catch(() => setSlots([]));
  }, [reservationDate, confirmedBooking]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ reservation: ReservationRecord }>('/api/reservations', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          reservationDate,
          reservationTime,
          guestCount,
          reservationType,
          specialRequests,
        }),
      });
      setConfirmedBooking(res.reservation);
      notify(`Reservation ${res.reservation.referenceCode} submitted.`, 'success');
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Unable to submit booking.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4EFE5] pt-24 pb-20 text-[#21170F]">
      {/* Flagship Header */}
      <section className="bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Physical Coffee House & Ceremony Lounge
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
            Addis Ababa Flagship
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E3D8C7]">
            Visit our Bole Medhanialem sanctuary for specialty espresso, pour-overs, and live
            traditional Ethiopian coffee ceremonies hosted throughout the day.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        {/* Interior & Ceremony Gallery */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <img
              src="/src/assets/images/coffee_house_interior_1796641370561.jpg"
              alt="Habesha Coffee House Addis Ababa interior lounge"
              referrerPolicy="no-referrer"
              className="h-full max-h-[460px] w-full object-cover border border-[#E3D8C7]"
            />
          </div>
          <div className="grid gap-6 lg:col-span-4">
            <img
              src="/src/assets/images/hero_ceremony_scene_1796641345492.jpg"
              alt="Traditional ceremony seating area"
              referrerPolicy="no-referrer"
              className="h-52 w-full object-cover border border-[#E3D8C7]"
            />
            <img
              src="/src/assets/images/coffee_jebena_set_1796641371225.jpg"
              alt="Handcrafted clay jebena service"
              referrerPolicy="no-referrer"
              className="h-52 w-full object-cover border border-[#E3D8C7]"
            />
          </div>
        </div>

        {/* Location Details + Live Reservation Form */}
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          {/* Left: Details & Map */}
          <div className="space-y-8 lg:col-span-5">
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <h2 className="font-serif text-2xl font-semibold">Flagship Information</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A06B]" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#593C29]">
                      Address
                    </dt>
                    <dd className="mt-0.5 text-[#21170F]">{siteContent.address}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A06B]" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#593C29]">
                      Opening Hours
                    </dt>
                    <dd className="mt-0.5 text-[#21170F]">{siteContent.openingHours}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A06B]" />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[#593C29]">
                      Concierge
                    </dt>
                    <dd className="mt-0.5 text-[#21170F]">
                      {siteContent.phone} · {siteContent.email}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-6 border-t border-[#E3D8C7] pt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#593C29]">
                  Available Experiences
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#3D281B]">
                  Single-Origin Espresso & Pour-Over Bar · Live Traditional Coffee Ceremonies ·
                  Private Tasting Room · Corporate & Cultural Events · Freshly Roasted Bean Counter
                </p>
              </div>
            </div>

            {/* Embedded Google Maps Location Frame */}
            <div className="overflow-hidden border border-[#E3D8C7] bg-[#FAF7F2]">
              <iframe
                title="Habesha Coffee House Bole Addis Ababa Location"
                src="https://www.google.com/maps?q=Bole+Medhanialem+Addis+Ababa+Ethiopia&output=embed"
                loading="lazy"
                className="h-64 w-full border-0"
              />
            </div>
          </div>

          {/* Right: Server-Validated Booking & Ceremony Reservation Form */}
          <div className="lg:col-span-7">
            <div className="border border-[#E3D8C7] bg-[#FAF7F2] p-8">
              <div className="flex items-center gap-2 text-xs text-[#593C29]">
                <Calendar className="h-4 w-4 text-[#C4A06B]" />
                <span>Real-Time Server Availability Verification</span>
              </div>
              <h2 className="mt-2 font-serif text-3xl font-semibold">
                Reserve a Table or Private Ceremony
              </h2>

              {confirmedBooking ? (
                <div className="mt-6 border border-[#334536] bg-[#334536]/10 p-6">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#334536]">
                    Booking Received
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-[#21170F]">
                    Reference: {confirmedBooking.referenceCode}
                  </h3>
                  <p className="mt-2 text-sm text-[#3D281B]">
                    Thank you, {confirmedBooking.customerName}. Your{' '}
                    {confirmedBooking.reservationType.replace('_', ' ')} request for{' '}
                    {confirmedBooking.guestCount} guests on {confirmedBooking.reservationDate} at{' '}
                    {confirmedBooking.reservationTime} has been recorded and awaits concierge
                    confirmation.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="mt-5 bg-[#21170F] px-5 py-2.5 text-xs font-semibold text-[#F4EFE5] cursor-pointer"
                  >
                    Make Another Booking
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {/* Reservation Type Selector */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[#21170F]">
                      Reservation Type
                    </label>
                    <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
                      {[
                        { id: 'table', label: 'Lounge Table' },
                        { id: 'private_ceremony', label: 'Private Ceremony' },
                        { id: 'special_event', label: 'Special Event' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setReservationType(
                              opt.id as 'table' | 'private_ceremony' | 'special_event'
                            )
                          }
                          className={`border py-3 text-xs font-semibold transition-colors cursor-pointer ${
                            reservationType === opt.id
                              ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                              : 'border-[#CFC0A8] bg-[#F4EFE5] text-[#21170F]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Date & Guests */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="res-date" className="block text-xs font-medium text-[#21170F]">
                        Date
                      </label>
                      <input
                        id="res-date"
                        type="date"
                        required
                        min={new Date().toISOString().slice(0, 10)}
                        value={reservationDate}
                        onChange={(e) => setReservationDate(e.target.value)}
                        className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="res-guests" className="block text-xs font-medium text-[#21170F]">
                        Number of Guests
                      </label>
                      <input
                        id="res-guests"
                        type="number"
                        required
                        min={1}
                        max={30}
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                        className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Time Slots with live availability */}
                  <div>
                    <p className="text-xs font-medium text-[#21170F]">
                      Select Time Slot ({reservationDate})
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {(slots.length > 0
                        ? slots
                        : ['09:00', '10:30', '12:00', '14:30', '16:00', '18:00', '19:30'].map(
                            (time) => ({
                              time,
                              tableAvailable: true,
                              ceremonyAvailable: true,
                              bookedGuests: 0,
                            })
                          )
                      ).map((slot) => {
                        const available =
                          reservationType === 'table'
                            ? slot.tableAvailable
                            : slot.ceremonyAvailable;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!available}
                            onClick={() => setReservationTime(slot.time)}
                            className={`border py-2 font-mono text-xs tabular-nums transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                              reservationTime === slot.time && available
                                ? 'border-[#21170F] bg-[#21170F] text-[#D7B98A]'
                                : 'border-[#CFC0A8] bg-[#F4EFE5] text-[#21170F]'
                            }`}
                          >
                            {slot.time}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Guest Contact Info */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="res-name" className="block text-xs font-medium text-[#21170F]">
                        Full Name
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="res-phone" className="block text-xs font-medium text-[#21170F]">
                        Phone Number
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+251 9..."
                        className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="res-email" className="block text-xs font-medium text-[#21170F]">
                      Email Address
                    </label>
                    <input
                      id="res-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="res-notes" className="block text-xs font-medium text-[#21170F]">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      id="res-notes"
                      rows={3}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="Preferred origin roast, celebration notes, dietary preferences..."
                      className="mt-1.5 w-full border border-[#CFC0A8] bg-[#F4EFE5] p-3 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#21170F] py-3.5 text-sm font-semibold text-[#F4EFE5] transition-colors hover:bg-[#3D281B] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Checking Availability...' : 'Confirm Reservation Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
