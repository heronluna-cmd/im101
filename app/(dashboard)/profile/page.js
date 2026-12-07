"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import {
  buildBookings,
  getServerSnapshot as getBookingsServerSnapshot,
  getSnapshot as getBookingsSnapshot,
  isActiveBooking,
  subscribe as subscribeBookings,
} from "@/lib/constants/bookingStore";

/* ---------- Text nga makita sa header (permanente na) ---------- */
const USER_ROLE = "Event Organizer";

/* ---------- Events nga gi-add sa Calendar page ---------- */
const EVENTS_KEY = "eventiqueCalendarEvents";
const CHANGE_EVENT = "eventique-storage-change";

function subscribeEvents(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getEventsSnapshot() {
  try {
    return localStorage.getItem(EVENTS_KEY);
  } catch {
    return null;
  }
}
const getEventsServerSnapshot = () => null;

/* ---------- Static nga info sa venue ---------- */
const VENUE = {
  livesIn: "Lives in Davao City",
  from: "From Agdao, Davao Del Sur, Philippines",
  reviews: "4 reviews",
  phone: "(082) 295 2589",
  phoneHref: "tel:0822952589",
  messenger: "Eventique Hall",
};

const MENU = [
  { href: "/bookings", label: "My Bookings", icon: "ticket" },
  { href: "/calendar", label: "My Calendar", icon: "calendar" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/notifications", label: "Notifications", icon: "bell" },
];

const NAV = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

function InfoRow({ icon, children }) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center text-gray-900">
        {icon}
      </span>
      <p className="text-sm font-medium text-gray-900">{children}</p>
    </div>
  );
}

export default function ProfilePage() {
  /* ----- Live nga counts ----- */
  const bookingsSnapshot = useSyncExternalStore(
    subscribeBookings,
    getBookingsSnapshot,
    getBookingsServerSnapshot
  );
  const eventsRaw = useSyncExternalStore(
    subscribeEvents,
    getEventsSnapshot,
    getEventsServerSnapshot
  );

  // Bookings nga makita sa Bookings page (dili archived)
  const bookings = useMemo(
    () => buildBookings(bookingsSnapshot).filter((b) => b.date && !b.archived),
    [bookingsSnapshot]
  );

  // Events nga gi-add sa Calendar page
  const customEvents = useMemo(() => {
    if (eventsRaw === null) return [];
    try {
      const parsed = JSON.parse(eventsRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [eventsRaw]);

  // Events = tanang makita sa Calendar (active bookings + gi-add nga events)
  const eventsCount = bookings.filter(isActiveBooking).length + customEvents.length;
  const bookingsCount = bookings.length;

  // TODO: ilisi kung naa nay messages store. I-send ang code sa Messages page.
  const messagesCount = 0;

  const STATS = [
    { label: "Events", value: eventsCount, icon: "calendar", href: "/calendar" },
    { label: "Bookings", value: bookingsCount, icon: "ticket", href: "/bookings" },
    { label: "Messages", value: messagesCount, icon: "message", href: "/messages" },
  ];

  return (
    <main className="min-h-screen bg-gray-50">
      {/* DESKTOP TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-gray-200 bg-white md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link href="/dashboard" className="text-lg font-extrabold text-indigo-700">
            Eventique Hall
          </Link>

          <div className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = item.href === "/profile";

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-purple-100 text-purple-700"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* PURPLE HEADER */}
      <header className="bg-indigo-700 pb-20 pt-6 md:rounded-b-[2.5rem] md:pt-10">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="mb-4 flex items-center justify-between md:hidden">
            <span className="w-10" />
            <h1 className="text-lg font-bold text-white">Profile</h1>
            <span className="w-10" />
          </div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <h2 className="text-xl font-bold text-white md:text-3xl">
              {USER_ROLE}
            </h2>
          </div>
        </div>
      </header>

      <div className="mx-auto -mt-12 max-w-6xl px-4 pb-28 md:px-8 md:pb-12">
        {/* STATS */}
        <section className="grid grid-cols-3 gap-3 md:gap-4">
          {STATS.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="flex flex-col items-center rounded-xl bg-white p-3 text-center shadow-lg transition hover:shadow-xl md:p-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                <Icon name={stat.icon} className="h-5 w-5" />
              </span>
              <p className="mt-2 text-lg font-bold text-indigo-900 md:text-2xl">
                {stat.value}
              </p>
              <p className="text-[10px] font-medium text-gray-500 md:text-xs">
                {stat.label}
              </p>
            </Link>
          ))}
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* VENUE INFO */}
          <section className="rounded-xl bg-white p-5 shadow-md md:p-6">
            {/* Personal details */}
            <h2 className="text-xl font-extrabold text-gray-900">Personal details</h2>
            <div className="mt-4 space-y-4">
              <InfoRow icon={<Icon name="pin" className="h-6 w-6" />}>
                {VENUE.livesIn}
              </InfoRow>
              <InfoRow icon={<Icon name="home" className="h-6 w-6" />}>
                {VENUE.from}
              </InfoRow>
            </div>

            {/* Details */}
            <h2 className="mt-7 text-xl font-extrabold text-gray-900">Details</h2>
            <div className="mt-4 space-y-4">
              <InfoRow
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                  </svg>
                }
              >
                {VENUE.reviews}
              </InfoRow>
            </div>

            {/* Contact info */}
            <h2 className="mt-7 text-xl font-extrabold text-gray-900">Contact info</h2>
            <div className="mt-4 space-y-4">
              <InfoRow icon={<Icon name="phone" className="h-6 w-6" />}>
                <a href={VENUE.phoneHref} className="hover:underline">
                  {VENUE.phone}
                </a>
              </InfoRow>
              <InfoRow icon={<Icon name="message" className="h-6 w-6" />}>
                {VENUE.messenger}
              </InfoRow>
            </div>
          </section>

          {/* MENU + LOGOUT */}
          <section className="self-start">
            <div className="overflow-hidden rounded-xl bg-white shadow-md">
              {MENU.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-4 py-4 text-sm font-medium text-gray-800 transition hover:bg-purple-50 ${
                    index > 0 ? "border-t border-gray-100" : ""
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                      <Icon name={item.icon} className="h-4 w-4" />
                    </span>
                    {item.label}
                  </span>

                  <Icon name="next" className="h-4 w-4 text-gray-400" />
                </Link>
              ))}
            </div>

            <Link
              href="/homepage"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-3 text-sm font-semibold text-red-500 shadow-sm transition hover:bg-red-50"
            >
              <Icon name="logout" className="h-4 w-4" />
              Log Out
            </Link>
          </section>
        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-gray-200 bg-white px-3 py-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/profile";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium text-purple-700 ${
                active ? "[&>svg]:fill-purple-200" : ""
              }`}
            >
              <Icon name={item.icon} className="h-6 w-6" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </main>
  );
}