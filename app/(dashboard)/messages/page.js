
"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";

const INITIAL_MESSAGES = [
  {
    id: 1,
    name: "Event Team",
    preview: "Don't forget our meeting at 2PM today to finalize the agenda.",
    time: "9:30 AM",
    unread: 2,
    important: true,
    icon: "users",
  },
  {
    id: 2,
    name: "Angela Babao",
    preview: "Hi Reyver, I have question about the venue layout.",
    time: "8:45 AM",
    unread: 1,
    important: false,
    initials: "AB",
  },
  {
    id: 3,
    name: "Venue Support",
    preview: "Your booking for Tech Summit 2025 is confirmed.",
    time: "Yesterday",
    unread: 0,
    important: true,
    icon: "reports",
  },
  {
    id: 4,
    name: "Christian Dagoy",
    preview: "Thanks for the quick response!",
    time: "Yesterday",
    unread: 0,
    important: false,
    initials: "CD",
  },
  {
    id: 5,
    name: "Design Team",
    preview: "Please review the new banner design.",
    time: "May 5",
    unread: 0,
    important: false,
    icon: "group",
  },
  {
    id: 6,
    name: "Finance Department",
    preview: "Invoice for April events has been processed.",
    time: "May 1",
    unread: 0,
    important: true,
    icon: "dollar",
  },
];

const FILTERS = ["All", "Unread", "Important"];

const NAV = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

export default function MessagesPage() {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const visible = messages.filter((message) => {
    const matchesFilter =
      filter === "All" ||
      (filter === "Unread" && message.unread > 0) ||
      (filter === "Important" && message.important);

    const text = (message.name + " " + message.preview).toLowerCase();

    return matchesFilter && text.includes(search.toLowerCase());
  });

  // When a conversation is opened, mark it as read
  function openMessage(id) {
    setMessages((current) =>
      current.map((message) =>
        message.id === id ? { ...message, unread: 0 } : message
      )
    );
  }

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
              const active = item.href === "/messages";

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

      {/* MOBILE HEADER */}
      <header className="flex items-center justify-between border-b border-[#E5D8C8] bg-[#FFFDF8] px-5 pb-4 pt-6 md:hidden">
        <button
          type="button"
          aria-label="Menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDE3D5] text-[#4A211F]"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-bold text-[#4A211F]">Messages</h1>

        <button
          type="button"
          aria-label="Filter"
          className="text-[#6B382B]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7"
            aria-hidden="true"
          >
            <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />
          </svg>
        </button>
      </header>

      {/* PAGE CONTENT */}
      <div className="mx-auto max-w-3xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">
        {/* PAGE TITLE (DESKTOP) */}
        <div className="mb-7 hidden md:block">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-[#A1844D]">
            Stay Connected
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#4A211F]">
            Messages
          </h1>

          <p className="mt-2 text-sm text-[#89796D]">
            Stay in touch with your team, venues, and clients.
          </p>
        </div>

        {/* SEARCH + COMPOSE */}
        <div className="flex items-center gap-3">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3 shadow-sm transition focus-within:border-[#C6A15B] focus-within:ring-2 focus-within:ring-[#C6A15B]/20">
            <Icon name="search" className="h-5 w-5 shrink-0 text-[#89796D]" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages..."
              className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#B3A496]"
            />
          </div>

          <button
            type="button"
            aria-label="New message"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#4A211F] text-[#FFFDF8] shadow-md transition hover:bg-[#6B382B] active:scale-95"
          >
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
              <path d="M11 4H5a1 1 0 00-1 1v14a1 1 0 001 1h14a1 1 0 001-1v-6" />
              <path d="M18.5 3.5a2.1 2.1 0 013 3L12 16l-4 1 1-4z" />
            </svg>
          </button>
        </div>

        {/* FILTER CHIPS */}
        <div className="mt-5 flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full border px-6 py-2 text-xs font-semibold transition ${
                filter === item
                  ? "border-[#4A211F] bg-[#4A211F] text-[#FFFDF8] shadow-sm"
                  : "border-[#E5D8C8] bg-[#FFFDF8] text-[#89796D] hover:border-[#C6A15B] hover:text-[#4A211F]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* MESSAGE LIST */}
        <section className="mt-5 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] shadow-[0_4px_16px_rgba(74,33,31,0.06)]">
          <div className="flex items-center justify-between border-b border-[#E5D8C8] px-5 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#4A211F]">
                Your Conversations
              </h2>
              <p className="mt-0.5 text-xs text-[#89796D]">
                {visible.length} {visible.length === 1 ? "conversation" : "conversations"}
              </p>
            </div>

            <Icon name="message" className="h-5 w-5 text-[#C6A15B]" />
          </div>

          {visible.map((message, index) => (
            <button
              key={message.id}
              type="button"
              onClick={() => openMessage(message.id)}
              className={`flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-[#F8F2E8] md:px-5 ${
                index > 0 ? "border-t border-[#EDE3D5]" : ""
              }`}
            >
              {/* AVATAR */}
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold ${
                  message.unread > 0
                    ? "bg-[#4A211F] text-[#FFFDF8]"
                    : "bg-[#EDE3D5] text-[#6B382B]"
                }`}
              >
                {message.icon ? (
                  <Icon name={message.icon} className="h-6 w-6" />
                ) : (
                  message.initials
                )}
              </span>

              {/* NAME + PREVIEW */}
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm text-[#42332D] ${
                    message.unread > 0 ? "font-extrabold" : "font-bold"
                  }`}
                >
                  {message.name}
                </span>

                <span className="mt-1 line-clamp-2 block text-[11px] leading-snug text-[#89796D]">
                  {message.preview}
                </span>

                {message.important && (
                  <span className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#A1844D]">
                    <Icon name="star" className="h-3 w-3" />
                    Important
                  </span>
                )}
              </span>

              {/* TIME + UNREAD BADGE */}
              <span className="flex shrink-0 flex-col items-end gap-2 self-start pt-1">
                <span className="text-[10px] text-[#89796D]">
                  {message.time}
                </span>

                {message.unread > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4A211F] px-1.5 text-[10px] font-bold text-[#FFFDF8]">
                    {message.unread}
                  </span>
                )}
              </span>
            </button>
          ))}

          {visible.length === 0 && (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EDE3D5]">
                <Icon name="message" className="h-6 w-6 text-[#89796D]" />
              </div>

              <p className="text-sm font-semibold text-[#6B382B]">
                No messages found.
              </p>

              <p className="mt-1 text-xs text-[#89796D]">
                Try changing your search or filter.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/messages";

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
