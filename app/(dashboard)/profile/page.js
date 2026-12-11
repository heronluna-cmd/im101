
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

/* ---------- Text nga makita sa header ---------- */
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
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDE3D5] text-[#6B382B]">
        {icon}
      </span>

      <p className="text-sm font-medium text-[#42332D]">
        {children}
      </p>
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

  // Events = tanang makita sa Calendar
  const eventsCount =
    bookings.filter(isActiveBooking).length + customEvents.length;

  const bookingsCount = bookings.length;

  // TODO: ilisi kung naa nay messages store.
  const messagesCount = 0;

  const STATS = [
    {
      label: "Events",
      value: eventsCount,
      icon: "calendar",
      href: "/calendar",
    },
    {
      label: "Bookings",
      value: bookingsCount,
      icon: "ticket",
      href: "/bookings",
    },
    {
      label: "Messages",
      value: messagesCount,
      icon: "message",
      href: "/messages",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F4EBDD] text-[#42332D]">
      {/* DESKTOP TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-[#E5D8C8] bg-[#FFFDF8] md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link
            href="/dashboard"
            className="text-lg font-extrabold tracking-wide text-[#4A211F]"
          >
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
                      ? "bg-[#4A211F] text-[#FFFDF8]"
                      : "text-[#6B5B4F] hover:bg-[#EDE3D5] hover:text-[#4A211F]"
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

      {/* PROFILE HEADER */}
      <header className="relative overflow-hidden bg-[#4A211F] pb-24 pt-7 md:rounded-b-[2.5rem] md:pb-28 md:pt-12">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-[#C6A15B]/20" />
        <div className="pointer-events-none absolute -right-10 -top-14 h-52 w-52 rounded-full border border-[#C6A15B]/15" />

        <div className="relative mx-auto max-w-6xl px-5 md:px-8">
          {/* MOBILE TITLE */}
          <div className="mb-7 flex items-center justify-between md:hidden">
            <span className="w-10" />

            <h1 className="text-lg font-bold text-[#FFFDF8]">
              Profile
            </h1>

            <span className="w-10" />
          </div>

          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#D6B978]">
              Your Eventique Account
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-[#FFFDF8] md:text-4xl">
              {USER_ROLE}
            </h2>

            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#E5D8C8] md:text-sm">
              Manage your venue information, account activities, and event
              management shortcuts.
            </p>

            <div className="mt-5 flex items-center gap-2 rounded-full border border-[#C6A15B]/30 bg-[#FFFDF8]/10 px-4 py-2">
              <span className="h-2 w-2 rounded-full bg-[#C6A15B]" />
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#F4EBDD]">
                Eventique Hall
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* PAGE CONTENT */}
      <div className="relative mx-auto -mt-14 max-w-6xl px-4 pb-28 md:px-8 md:pb-12">
        {/* STATS */}
        <section className="grid grid-cols-3 gap-3 md:gap-5">
          {STATS.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group flex flex-col items-center rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-3 text-center shadow-[0_4px_16px_rgba(74,33,31,0.07)] transition hover:-translate-y-1 hover:shadow-lg md:p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE3D5] text-[#6B382B] transition group-hover:bg-[#4A211F] group-hover:text-[#FFFDF8] md:h-12 md:w-12">
                <Icon name={stat.icon} className="h-5 w-5 md:h-6 md:w-6" />
              </span>

              <p className="mt-3 text-xl font-extrabold text-[#4A211F] md:text-3xl">
                {stat.value}
              </p>

              <p className="mt-1 text-[10px] font-semibold text-[#89796D] md:text-xs">
                {stat.label}
              </p>
            </Link>
          ))}
        </section>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr]">
          {/* VENUE INFORMATION */}
          <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-[0_4px_16px_rgba(74,33,31,0.06)] md:p-7">
            {/* PERSONAL DETAILS */}
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4A211F] text-[#D6B978]">
                  <Icon name="profile" className="h-5 w-5" />
                </span>

                <div>
                  <h2 className="text-lg font-extrabold text-[#4A211F]">
                    Personal Details
                  </h2>
                  <p className="text-[10px] text-[#89796D]">
                    Location information
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <InfoRow icon={<Icon name="pin" className="h-5 w-5" />}>
                  {VENUE.livesIn}
                </InfoRow>

                <InfoRow icon={<Icon name="home" className="h-5 w-5" />}>
                  {VENUE.from}
                </InfoRow>
              </div>
            </div>

            <div className="my-7 border-t border-[#E5D8C8]" />

            {/* DETAILS */}
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4A211F] text-[#D6B978]">
                  <Icon name="star" className="h-5 w-5" />
                </span>

                <div>
                  <h2 className="text-lg font-extrabold text-[#4A211F]">
                    Details
                  </h2>
                  <p className="text-[10px] text-[#89796D]">
                    Venue information
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <InfoRow
                  icon={
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                      aria-hidden="true"
                    >
                      <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                    </svg>
                  }
                >
                  {VENUE.reviews}
                </InfoRow>
              </div>
            </div>

            <div className="my-7 border-t border-[#E5D8C8]" />

            {/* CONTACT INFO */}
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4A211F] text-[#D6B978]">
                  <Icon name="phone" className="h-5 w-5" />
                </span>

                <div>
                  <h2 className="text-lg font-extrabold text-[#4A211F]">
                    Contact Information
                  </h2>
                  <p className="text-[10px] text-[#89796D]">
                    Get in touch with the venue
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <InfoRow icon={<Icon name="phone" className="h-5 w-5" />}>
                  <a
                    href={VENUE.phoneHref}
                    className="transition hover:text-[#A1844D] hover:underline"
                  >
                    {VENUE.phone}
                  </a>
                </InfoRow>

                <InfoRow icon={<Icon name="message" className="h-5 w-5" />}>
                  {VENUE.messenger}
                </InfoRow>
              </div>
            </div>
          </section>

          {/* MENU + LOGOUT */}
          <section className="self-start">
            <div className="mb-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A1844D]">
                Quick Access
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-[#4A211F]">
                Account Menu
              </h2>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] shadow-[0_4px_16px_rgba(74,33,31,0.06)]">
              {MENU.map((item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-4 py-4 text-sm font-medium text-[#42332D] transition hover:bg-[#F8F2E8] md:px-5 ${
                    index > 0 ? "border-t border-[#EDE3D5]" : ""
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDE3D5] text-[#6B382B]">
                      <Icon name={item.icon} className="h-5 w-5" />
                    </span>

                    {item.label}
                  </span>

                  <Icon name="next" className="h-4 w-4 text-[#A99A8D]" />
                </Link>
              ))}
            </div>

            {/* LOG OUT */}
            <Link
              href="/homepage"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8C9C3] bg-[#FFFDF8] py-3.5 text-sm font-semibold text-[#A64D45] shadow-sm transition hover:bg-[#F5DEDA]"
            >
              <Icon name="logout" className="h-4 w-4" />
              Log Out
            </Link>

            <p className="mt-4 text-center text-[10px] text-[#A99A8D]">
              Eventique Hall · Rustic Elegance
            </p>
          </section>
        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/profile";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium transition ${
                active ? "text-[#4A211F]" : "text-[#89796D]"
              }`}
            >
              <Icon name={item.icon} className="h-6 w-6" />
              {item.label}

              {active && (
                <span className="mt-0.5 h-1 w-1 rounded-full bg-[#C6A15B]" />
              )}
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
