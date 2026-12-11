"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import { getSession } from "@/lib/auth";
import { findUserByEmail } from "@/lib/users";
import {
  buildBookings,
  getServerSnapshot,
  getSnapshot,
  isActiveBooking,
  subscribe,
  to12h,
} from "@/lib/constants/bookingStore";

const NAV = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getGreeting(date) {
  const h = date.getHours();
  return h < 12 ? "Good Morning" : h < 18 ? "Good Afternoon" : "Good Evening";
}

/* ---------- Pangalan sa naka-login nga user ---------- */

function pickName(obj) {
  if (!obj || typeof obj !== "object") return "";
  return (
    obj.username ||
    obj.userName ||
    obj.name ||
    obj.fullName ||
    obj.displayName ||
    obj.firstName ||
    ""
  );
}

function resolveName(session) {
  const user = session && session.user ? session.user : session;
  if (!user || typeof user !== "object") return "";

  let name = pickName(user);

  // Kung email ra ang naa sa session, pangitaa sa users store
  if (!name && typeof user.email === "string") {
    name = pickName(findUserByEmail(user.email)) || user.email.split("@")[0];
  }

  return name;
}

export default function DashboardPage() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Parehong source sa Bookings ug Calendar
  const bookings = useMemo(
    () => buildBookings(snapshot).filter((b) => b.date && !b.archived),
    [snapshot]
  );

  const [now] = useState(() => new Date());
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [userName, setUserName] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsRead, setNotificationsRead] = useState(false);

  // Kuhaon ang username sa naka-login nga user
  useEffect(() => {
    let cancelled = false;

    Promise.resolve(getSession())
      .then((session) => {
        if (!cancelled) setUserName(resolveName(session));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") setNotificationsOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const inThisMonth = (b) => {
    const d = parseKey(b.date);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  };

  // Total Events = active nga events ning bulana (dili Cancelled / Completed)
  const eventsThisMonth = bookings.filter((b) => isActiveBooking(b) && inThisMonth(b)).length;

  // Reservations = tanang bookings ning bulana
  const reservationsThisMonth = bookings.filter(inThisMonth).length;

  // Monthly Bookings: January hangtod December
  const counts = Array(12).fill(0);
  bookings.forEach((b) => {
    if (b.status === "Cancelled") return;
    const d = parseKey(b.date);
    if (d.getFullYear() === year) counts[d.getMonth()] += 1;
  });

  const top = Math.ceil(Math.max(4, ...counts) / 4) * 4;
  const ticks = [4, 3, 2, 1, 0].map((i) => (top / 4) * i);

  const years = [
    ...new Set([now.getFullYear(), ...bookings.map((b) => parseKey(b.date).getFullYear())]),
  ].sort();

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = bookings
    .filter((b) => isActiveBooking(b) && parseKey(b.date) >= today)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) || (a.startTime || "").localeCompare(b.startTime || "")
    )
    .slice(0, 5);

  return (
    <main className="min-h-screen bg-[#F4EBDD]">
      {/* DESKTOP TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-[#E5D8C8] bg-[#FFFDF8] md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link href="/dashboard" className="text-lg font-extrabold text-[#4A211F]">
            Eventique Hall
          </Link>

          <div className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = item.href === "/dashboard";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[#EDE3D5] text-[#4A211F]"
                      : "text-[#89796D] hover:bg-[#F4EBDD] hover:text-[#4A211F]"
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

      {/* HEADER */}
      <div className="bg-[#4A211F] pb-24 pt-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A15B] bg-[#6B382B] text-[#FFFDF8]">
              <Icon name="profile" className="h-7 w-7" />
            </span>
            <div className="text-[#FFFDF8]">
              <h1 suppressHydrationWarning className="text-xl font-bold">
                {getGreeting(now)}
                {userName ? ", " + userName : ""}! 👋
              </h1>
            </div>
          </div>

          <button
            type="button"
            aria-label="Notifications"
            className="relative text-[#FFFDF8]"
            onClick={() => setNotificationsOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-7 w-7">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
            </svg>
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A15B] px-1 text-[10px] font-bold text-[#4A211F]">
              {notificationsRead ? 0 : upcoming.length + (reservationsThisMonth > 0 ? 1 : 0)}
            </span>
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-28 md:px-8 md:pb-12">
        {/* STATS */}
        <section className="-mt-16 grid grid-cols-2 gap-4">
          {[
            { label: "Total Events", value: eventsThisMonth, icon: "calendar", href: "/calendar" },
            { label: "Reservations", value: reservationsThisMonth, icon: "users", href: "/reservations" },
          ].map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#C6A15B]/60 hover:shadow-md"
            >
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDE3D5] text-[#6B382B]">
                <Icon name={s.icon} className="h-5 w-5" />
              </span>
              <p className="mt-2 text-3xl font-extrabold text-[#4A211F]">{s.value}</p>
              <p className="text-sm font-semibold text-[#42332D]">{s.label}</p>
              <p className="text-xs text-[#89796D]">This Month</p>
            </Link>
          ))}
        </section>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* UPCOMING EVENTS */}
          <section>
            <h2 className="mb-3 text-lg font-bold text-[#4A211F]">Upcoming Events</h2>
            {upcoming.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8C7B4] bg-[#FFFDF8] py-12 text-center text-[#89796D]">
                No upcoming events.
              </div>
            ) : (
              <ul className="space-y-3">
                {upcoming.map((b) => (
                  <li key={b.id}>
                    <Link
                      href="/calendar"
                      className="block rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#C6A15B]/60 hover:shadow-md"
                    >
                      <p className="text-sm font-bold text-[#42332D]">{b.title}</p>
                      <p className="mt-1 text-xs text-[#89796D]">
                        {parseKey(b.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                        {" · "}
                        {to12h(b.startTime)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* MONTHLY BOOKINGS */}
          <section className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#4A211F]">Monthly Bookings</h2>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-2 py-1 text-xs text-[#6B382B] outline-none focus:border-[#C6A15B]"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex">
              <div className="flex h-56 flex-col justify-between pr-3 text-xs text-[#89796D]">
                {ticks.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>

              <div className="flex-1">
                <div className="relative h-56">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {ticks.map((t) => (
                      <div key={t} className="border-t border-[#EDE3D5]" />
                    ))}
                  </div>
                  <div className="relative flex h-full items-end justify-between gap-2">
                    {counts.map((c, i) => (
                      <div key={MONTHS[i]} className="flex h-full flex-1 flex-col items-center justify-end">
                        {c > 0 && (
                          <span className="mb-1 text-[10px] text-[#89796D]">{c}</span>
                        )}
                        <div
                          className="w-full max-w-8 rounded-t-md bg-[#6B382B]"
                          style={{ height: `${(c / top) * 100}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-2 flex justify-between gap-2 text-[11px] text-[#89796D]">
                  {MONTHS.map((m) => (
                    <span key={m} className="flex-1 text-center">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/dashboard";
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium ${
                active ? "text-[#4A211F]" : "text-[#89796D]"
              }`}
            >
              <Icon name={item.icon} className="h-6 w-6" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* NOTIFICATIONS DROPDOWN */}
      {notificationsOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setNotificationsOpen(false)}
          />
          <div className="fixed right-4 top-20 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-4 shadow-[0_16px_40px_rgba(74,33,31,0.18)] md:right-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#4A211F]">Notifications</h2>
                <p className="text-xs text-[#89796D]">Your latest event updates</p>
              </div>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotificationsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#89796D] transition hover:bg-[#F4EBDD] hover:text-[#4A211F]"
              >
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 max-h-[55vh] space-y-1 overflow-y-auto">
              {upcoming.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D8C7B4] px-4 py-8 text-center text-sm text-[#89796D]">
                  No upcoming event notifications.
                </div>
              ) : (
                upcoming.map((booking) => (
                  <Link
                    key={booking.id}
                    href="/calendar"
                    onClick={() => {
                      setNotificationsRead(true);
                      setNotificationsOpen(false);
                    }}
                    className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-[#F8F2E8]"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDE3D5] text-[#6B382B]">
                      <Icon name="calendar" className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[#42332D]">
                        {booking.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#89796D]">
                        {parseKey(booking.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })} · {to12h(booking.startTime)}
                      </span>
                    </span>
                    {!notificationsRead && (
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#C6A15B]" />
                    )}
                  </Link>
                ))
              )}

              {reservationsThisMonth > 0 && (
                <Link
                  href="/reservations"
                  onClick={() => {
                    setNotificationsRead(true);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-[#F8F2E8]"
                >
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDE3D5] text-[#6B382B]">
                    <Icon name="users" className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#42332D]">
                      {reservationsThisMonth} reservation{reservationsThisMonth === 1 ? "" : "s"} this month
                    </span>
                    <span className="mt-0.5 block text-xs text-[#89796D]">Open reservation details</span>
                  </span>
                  {!notificationsRead && (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#C6A15B]" />
                  )}
                </Link>
              )}
            </div>

            {upcoming.length + reservationsThisMonth > 0 && (
              <button
                type="button"
                onClick={() => setNotificationsRead(true)}
                className="mt-3 w-full rounded-lg border border-[#E5D8C8] py-2 text-xs font-semibold text-[#6B382B] transition hover:bg-[#F4EBDD]"
              >
                Mark all as read
              </button>
            )}
          </div>
        </>
      )}
    </main>
  );
}
