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
    <main className="min-h-screen bg-gray-50">
      {/* DESKTOP TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-gray-200 bg-white md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link
            href="/dashboard"
            className="text-lg font-extrabold text-indigo-700"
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

      {/* MOBILE HEADER */}
      <header className="flex items-center justify-between bg-white px-5 pt-6 md:hidden">
        <button
          type="button"
          aria-label="Menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-bold text-gray-900">Messages</h1>

        <button type="button" aria-label="Filter" className="text-purple-500">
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
        <div className="mb-6 hidden md:block">
          <h1 className="text-3xl font-extrabold text-gray-900">Messages</h1>
          <p className="mt-1 text-sm text-gray-500">
            Stay in touch with your team, venues, and clients.
          </p>
        </div>

        {/* SEARCH + COMPOSE */}
        <div className="flex items-center gap-3">
          <div className="flex flex-1 items-center gap-3 rounded-xl bg-purple-100 px-4 py-3">
            <Icon name="search" className="h-5 w-5 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-purple-300"
            />
          </div>

          <button
            type="button"
            aria-label="New message"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md hover:bg-indigo-700"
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
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-6 py-2 text-xs font-semibold shadow-md transition ${
                filter === item
                  ? "bg-indigo-700 text-white"
                  : "bg-white text-gray-500 hover:bg-purple-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* MESSAGE LIST */}
        <section className="mt-5 overflow-hidden rounded-xl bg-white shadow-lg">
          {visible.map((message, index) => (
            <button
              key={message.id}
              type="button"
              onClick={() => openMessage(message.id)}
              className={`flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-purple-50 ${
                index > 0 ? "border-t border-gray-100" : ""
              }`}
            >
              {/* AVATAR */}
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-sm font-extrabold text-indigo-700">
                {message.icon ? (
                  <Icon name={message.icon} className="h-6 w-6" />
                ) : (
                  message.initials
                )}
              </span>

              {/* NAME + PREVIEW */}
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-sm text-gray-900 ${
                    message.unread > 0 ? "font-extrabold" : "font-bold"
                  }`}
                >
                  {message.name}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-gray-500">
                  {message.preview}
                </span>
              </span>

              {/* TIME + UNREAD BADGE */}
              <span className="flex shrink-0 flex-col items-end gap-1.5 self-start pt-1">
                <span className="text-[10px] text-gray-500">
                  {message.time}
                </span>

                {message.unread > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded bg-indigo-700 px-1 text-[10px] font-bold text-white">
                    {message.unread}
                  </span>
                )}
              </span>
            </button>
          ))}

          {visible.length === 0 && (
            <p className="py-12 text-center text-sm text-gray-400">
              No messages found.
            </p>
          )}
        </section>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-gray-200 bg-white px-3 py-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/messages";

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