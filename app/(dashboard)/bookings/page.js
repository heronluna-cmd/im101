"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import {
  buildBookings,
  getServerSnapshot,
  getSnapshot,
  isInHistory,
  persist,
  subscribe,
  to12h,
} from "@/lib/constants/bookingStore";

const FILTERS = ["All", "Confirmed", "Pending", "Cancelled", "History"];
const STATUSES = ["Confirmed", "Pending", "Cancelled", "Completed"];

const STATUS_STYLES = {
  Confirmed: "bg-green-100 text-green-600",
  Pending: "bg-orange-100 text-orange-500",
  Cancelled: "bg-red-200 text-red-500",
  Completed: "bg-gray-200 text-gray-600",
};

const NAV = [
  { href: "/homepage", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

const EMPTY_FORM = {
  title: "",
  name: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "Eventique Hall",
  tickets: "",
  status: "Pending",
};

/* ---------- Helpers ---------- */

function formatDate(key) {
  if (!key) return "";
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function displayDate(booking) {
  return (
    formatDate(booking.date) +
    " • " +
    to12h(booking.startTime) +
    (booking.endTime ? " - " + to12h(booking.endTime) : "")
  );
}

function initialsOf(name) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/* ---------- Page ---------- */

export default function BookingsPage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState("");

  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const allBookings = useMemo(() => buildBookings(snapshot), [snapshot]);

  const visible = allBookings.filter((booking) => {
    // History = Completed na, o gi-delete (archived)
    // Ang archived dili na mugawas sa All / Confirmed / Pending / Cancelled
    const matchesFilter =
      filter === "History"
        ? isInHistory(booking)
        : !booking.archived &&
          (filter === "All" || booking.status === filter);

    const text = (
      booking.id +
      " " +
      booking.title +
      " " +
      booking.location
    ).toLowerCase();

    return matchesFilter && text.includes(search.toLowerCase());
  });

  /* ----- CRUD actions ----- */

  function showNotice(message) {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  }

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  // UPDATE (bukas ng form na may laman)
  function openEdit(booking) {
    setEditingId(booking.id);
    setForm({
      title: booking.title,
      name: booking.name || "",
      date: booking.date,
      startTime: booking.startTime,
      endTime: booking.endTime || "",
      location: booking.location,
      tickets: String(booking.tickets),
      status: booking.status,
    });
    setErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
  }

  function validate() {
    const found = {};
    const editing = editingId
      ? allBookings.find((b) => b.id === editingId)
      : null;

    if (!form.title.trim()) found.title = "Event name is required.";

    if (!form.name.trim() && !(editing && editing.initials))
      found.name = "Customer name is required.";

    if (!form.date) found.date = "Pick a date.";
    if (!form.startTime) found.startTime = "Pick a start time.";

    if (form.startTime && form.endTime && form.endTime <= form.startTime)
      found.endTime = "End time must be after start time.";

    if (!form.tickets || Number(form.tickets) < 1)
      found.tickets = "Enter at least 1.";

    return found;
  }

  function handleSave(e) {
    e.preventDefault();

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const values = {
      title: form.title.trim(),
      name: form.name.trim(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      location: form.location.trim() || "Eventique Hall",
      tickets: Number(form.tickets),
      status: form.status,
    };

    if (editingId) {
      // UPDATE
      const next = allBookings.map((booking) => {
        if (booking.id !== editingId) return booking;

        const updated = { ...booking, ...values };
        if (values.name) delete updated.initials;
        return updated;
      });

      persist(next);
      showNotice("Booking updated.");
    } else {
      // CREATE (backup lang; ang bagong booking ay ginagawa sa Reservation page)
      const created = {
        id: "BK-" + new Date().getTime().toString().slice(-6),
        unit: "Guest",
        ...values,
      };

      persist([created, ...allBookings]);
      showNotice("Booking created.");
    }

    closeForm();
  }

  // DELETE -> ibalhin sa History (archive).
  // Kung naa na sa History (Completed o archived), tangtangon gyud.
  function confirmDelete() {
    if (!deleteTarget) return;

    if (isInHistory(deleteTarget)) {
      persist(allBookings.filter((b) => b.id !== deleteTarget.id));
      showNotice("Booking permanently deleted.");
    } else {
      persist(
        allBookings.map((b) =>
          b.id === deleteTarget.id ? { ...b, archived: true } : b
        )
      );
      showNotice("Booking moved to History.");
    }

    setDeleteTarget(null);
  }

  // RESTORE gikan sa History
  function restoreBooking(booking) {
    persist(
      allBookings.map((b) =>
        b.id === booking.id ? { ...b, archived: false } : b
      )
    );
    showNotice("Booking restored.");
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500";

  const deletingFromHistory = deleteTarget ? isInHistory(deleteTarget) : false;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* TOAST */}
      {notice && (
        <div className="fixed right-4 top-4 z-[60] flex items-center gap-2 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white shadow-lg">
          <Icon name="check" className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* DESKTOP TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-gray-200 bg-white md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link
            href="/homepage"
            className="text-lg font-extrabold text-indigo-700"
          >
            Eventique Hall
          </Link>

          <div className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = item.href === "/bookings";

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

        <h1 className="text-lg font-bold text-gray-900">Bookings</h1>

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
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">
        {/* PAGE TITLE (DESKTOP) */}
        <div className="mb-6 hidden md:block">
          <h1 className="text-3xl font-extrabold text-gray-900">Bookings</h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage all your event bookings.
          </p>
        </div>

        {/* SEARCH + NEW BOOKING */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-[12rem] flex-1 items-center gap-3 rounded-xl bg-purple-100 px-4 py-3 md:max-w-md">
            <Icon name="search" className="h-5 w-5 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bookings..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-purple-300"
            />
          </div>

          <Link
            href="/reservations"
            className="flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-xs font-semibold text-white shadow-md hover:bg-indigo-800"
          >
            <Icon name="plus" className="h-4 w-4" />
            New Booking
          </Link>
        </div>

        {/* FILTER CHIPS */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-5 py-2 text-xs font-semibold shadow-md transition ${
                filter === item
                  ? "bg-indigo-700 text-white"
                  : "bg-white text-gray-500 hover:bg-purple-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* HISTORY NOTE */}
        {filter === "History" && (
          <p className="mt-4 text-xs text-gray-500">
            Showing completed bookings and bookings you deleted. Deleting from
            here removes them for good.
          </p>
        )}

        {/* BOOKING CARDS (READ) */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visible.map((booking) => {
            const unit = booking.unit || "Ticket";
            const inHistory = isInHistory(booking);

            return (
              <article
                key={booking.id}
                className={`rounded-xl border border-gray-100 bg-white p-4 shadow-md transition hover:shadow-lg ${
                  inHistory ? "opacity-80" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-indigo-700">
                      #{booking.id}
                    </p>

                    <h2 className="mt-1 text-sm font-bold text-gray-900 md:text-base">
                      {booking.title}
                    </h2>

                    <p className="mt-2 flex items-center gap-2 text-[11px] text-gray-500 md:text-xs">
                      <Icon name="calendar" className="h-3.5 w-3.5 shrink-0" />
                      {displayDate(booking)}
                    </p>

                    <p className="mt-1.5 flex items-center gap-2 text-[11px] text-gray-500 md:text-xs">
                      <Icon name="pin" className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{booking.location}</span>
                    </p>

                    <p className="mt-1.5 flex items-center gap-2 text-[11px] text-gray-400 md:text-xs">
                      <Icon name="profile" className="h-3.5 w-3.5 shrink-0" />
                      {booking.tickets}{" "}
                      {booking.tickets === 1 ? unit : unit + "s"}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-3">
                    <span
                      className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                        STATUS_STYLES[booking.status]
                      }`}
                    >
                      {booking.status}
                    </span>

                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-sm font-extrabold text-gray-900">
                      {booking.initials || initialsOf(booking.name)}
                    </span>
                  </div>
                </div>

                {/* ACTIONS (UPDATE / DELETE / RESTORE) */}
                <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-3">
                  {booking.archived && (
                    <button
                      type="button"
                      onClick={() => restoreBooking(booking)}
                      className="flex items-center gap-1.5 rounded-md bg-green-50 px-3 py-1.5 text-[11px] font-semibold text-green-600 hover:bg-green-100"
                    >
                      Restore
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openEdit(booking)}
                    className="flex items-center gap-1.5 rounded-md bg-purple-100 px-3 py-1.5 text-[11px] font-semibold text-purple-700 hover:bg-purple-200"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    >
                      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
                    </svg>
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(booking)}
                    className="flex items-center gap-1.5 rounded-md bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-500 hover:bg-red-100"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                    {inHistory ? "Delete forever" : "Delete"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {visible.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white py-12 text-center text-sm text-gray-400">
            {filter === "History"
              ? "No past bookings yet."
              : "No bookings found."}
          </p>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <form
            onSubmit={handleSave}
            noValidate
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-gray-900">
                {editingId ? "Edit Booking" : "New Booking"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                className="text-gray-500 hover:text-gray-800"
              >
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Event Name
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Birthday Party"
                  className={inputClass}
                />
                {errors.title && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Full name"
                  className={inputClass}
                />
                {errors.name && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  className={inputClass}
                />
                {errors.date && (
                  <p className="mt-1 text-[11px] text-red-500">{errors.date}</p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Guests / Tickets
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.tickets}
                  onChange={(e) => updateField("tickets", e.target.value)}
                  placeholder="0"
                  className={inputClass}
                />
                {errors.tickets && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.tickets}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Start Time
                </label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => updateField("startTime", e.target.value)}
                  className={inputClass}
                />
                {errors.startTime && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.startTime}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  End Time (optional)
                </label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => updateField("endTime", e.target.value)}
                  className={inputClass}
                />
                {errors.endTime && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.endTime}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Location
                </label>
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-800">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className={inputClass}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-lg bg-indigo-700 py-2.5 text-xs font-semibold text-white hover:bg-indigo-800"
              >
                {editingId ? "Save Changes" : "Create Booking"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-base font-extrabold text-gray-900">
              {deletingFromHistory ? "Delete permanently?" : "Delete booking?"}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {deletingFromHistory
                ? "You are about to permanently delete "
                : "You are about to delete "}
              <strong className="text-gray-800">{deleteTarget.title}</strong>
              {" (#"}
              {deleteTarget.id}
              {deletingFromHistory
                ? "). This cannot be undone."
                : "). It will be moved to History and removed from the Calendar and Upcoming Events."}
            </p>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 rounded-lg bg-red-500 py-2.5 text-xs font-semibold text-white hover:bg-red-600"
              >
                {deletingFromHistory ? "Delete forever" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-gray-200 bg-white px-3 py-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/bookings";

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