
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";
import {
  isInHistory,
  persist,
  to12h,
} from "@/lib/constants/bookingStore";

const FILTERS = ["All", "Confirmed", "Pending", "Cancelled", "History"];
const STATUSES = ["Confirmed", "Pending", "Cancelled", "Completed"];

const STATUS_STYLES = {
  Confirmed: "bg-[#E2EBDD] text-[#496B45]",
  Pending: "bg-[#F5E8C9] text-[#96702E]",
  Cancelled: "bg-[#F5DEDA] text-[#A64D45]",
  Completed: "bg-[#EDE3D5] text-[#6B382B]",
};

const NAV = [
  { href: "/dashboard", label: "Home", icon: "home" },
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

/* ---------- HELPERS ---------- */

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

function timeForInput(value) {
  return value ? String(value).slice(0, 5) : "";
}

/* ---------- PAGE ---------- */

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [notice, setNotice] = useState("");

  /* ---------- LOAD BOOKINGS FROM MYSQL ---------- */

  async function loadBookings(showLoading = true) {
    if (showLoading) setLoading(true);

    setLoadError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load bookings.");
      }

      const result = data.bookings || [];

      setBookings(result);

      // Keep Calendar and Dashboard's shared booking cache synchronized.
      persist(result);

    } catch (error) {
      console.error("Loading bookings failed:", error);
      setLoadError(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  /* ---------- FILTER BOOKINGS ---------- */

  const visible = useMemo(() => {
    return bookings.filter((booking) => {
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
        booking.location +
        " " +
        booking.name
      ).toLowerCase();

      return matchesFilter && text.includes(search.toLowerCase());
    });
  }, [bookings, filter, search]);

  /* ---------- NOTIFICATIONS ---------- */

  function showNotice(message) {
    setNotice(message);

    setTimeout(() => {
      setNotice("");
    }, 3000);
  }

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  /* ---------- EDIT BOOKING ---------- */

  function openEdit(booking) {
    setEditingId(booking.id);

    setForm({
      title: booking.title,
      name: booking.name || "",
      date: booking.date,
      startTime: timeForInput(booking.startTime),
      endTime: timeForInput(booking.endTime),
      location: booking.location || "Eventique Hall",
      tickets: String(booking.tickets),
      status: booking.status,
    });

    setErrors({});
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;

    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  function validate() {
    const found = {};

    if (!form.title.trim()) {
      found.title = "Event name is required.";
    }

    if (!form.name.trim()) {
      found.name = "Customer name is required.";
    }

    if (!form.date) {
      found.date = "Pick a date.";
    }

    if (!form.startTime) {
      found.startTime = "Pick a start time.";
    }

    if (
      form.startTime &&
      form.endTime &&
      form.endTime <= form.startTime
    ) {
      found.endTime = "End time must be after start time.";
    }

    if (
      !form.tickets ||
      !Number.isInteger(Number(form.tickets)) ||
      Number(form.tickets) < 1
    ) {
      found.tickets = "Enter a valid whole number of at least 1.";
    }

    return found;
  }

  async function handleSave(e) {
    e.preventDefault();

    const found = validate();

    setErrors(found);

    if (Object.keys(found).length > 0) return;

    if (!editingId) {
      showNotice("New bookings must be created through Reservations.");
      return;
    }

    const booking = bookings.find((item) => item.id === editingId);

    if (!booking?.reservationId) {
      showNotice("Unable to identify this booking.");
      return;
    }

    const values = {
      reservationId: booking.reservationId,
      title: form.title.trim(),
      name: form.name.trim(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      location: form.location.trim() || "Eventique Hall",
      tickets: Number(form.tickets),
      status: form.status,
    };

    setSaving(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update booking.");
      }

      await loadBookings(false);

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);

      showNotice("Booking updated successfully.");

    } catch (error) {
      console.error("Booking update failed:", error);
      showNotice(error.message || "Unable to update booking.");
    } finally {
      setSaving(false);
    }
  }

  /* ---------- ARCHIVE OR PERMANENT DELETE ---------- */

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;

    const reservationId = deleteTarget.reservationId;

    if (!reservationId) {
      showNotice("Unable to identify this booking.");
      return;
    }

    const permanent = isInHistory(deleteTarget);

    setDeleting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: permanent ? "DELETE" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          permanent
            ? { reservationId }
            : { reservationId, archived: true }
        ),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to process booking.");
      }

      await loadBookings(false);

      setDeleteTarget(null);

      showNotice(
        permanent
          ? "Booking permanently deleted."
          : "Booking moved to History."
      );

    } catch (error) {
      console.error("Booking deletion failed:", error);
      showNotice(error.message || "Unable to process booking.");
    } finally {
      setDeleting(false);
    }
  }

  /* ---------- RESTORE BOOKING ---------- */

  async function restoreBooking(booking) {
    if (!booking.reservationId) {
      showNotice("Unable to identify this booking.");
      return;
    }

    try {
      const response = await fetch("/api/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reservationId: booking.reservationId,
          archived: false,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to restore booking.");
      }

      await loadBookings(false);

      showNotice("Booking restored successfully.");

    } catch (error) {
      console.error("Booking restoration failed:", error);
      showNotice(error.message || "Unable to restore booking.");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2.5 text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15";

  const deletingFromHistory = deleteTarget
    ? isInHistory(deleteTarget)
    : false;

  /* ---------- UI ---------- */

  return (
    <main className="min-h-screen bg-[#F4EBDD]">

      {/* TOAST */}

      {notice && (
        <div className="fixed right-4 top-4 z-[60] flex items-center gap-2 rounded-lg border border-[#C6A15B]/30 bg-[#4A211F] px-4 py-2 text-xs font-semibold text-[#FFFDF8] shadow-lg">
          <Icon name="check" className="h-4 w-4 text-[#C6A15B]" />
          {notice}
        </div>
      )}

      {/* DESKTOP NAVBAR */}

      <nav className="sticky top-0 z-40 hidden border-b border-[#E5D8C8] bg-[#FFFDF8] md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">

          <Link
            href="/dashboard"
            className="text-lg font-extrabold text-[#4A211F]"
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

      {/* MOBILE HEADER */}

      <header className="flex items-center justify-between border-b border-[#E5D8C8] bg-[#FFFDF8] px-5 pb-4 pt-6 md:hidden">

        <button
          type="button"
          aria-label="Menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDE3D5] text-[#4A211F]"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-bold text-[#4A211F]">
          Bookings
        </h1>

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

      <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">

        {/* PAGE TITLE */}

        <div className="mb-6 hidden md:block">
          <h1 className="text-3xl font-extrabold text-[#4A211F]">
            Bookings
          </h1>

          <p className="mt-1 text-sm text-[#89796D]">
            View and manage all your event bookings.
          </p>
        </div>

        {/* SEARCH + NEW BOOKING */}

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex min-w-[12rem] flex-1 items-center gap-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3 md:max-w-md">
            <Icon name="search" className="h-5 w-5 text-[#89796D]" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search bookings..."
              className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D]"
            />
          </div>

          <Link
            href="/reservations"
            className="flex items-center gap-2 rounded-xl bg-[#4A211F] px-5 py-3 text-xs font-semibold text-[#FFFDF8] shadow-md transition hover:bg-[#6B382B]"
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
              className={`rounded-full border px-5 py-2 text-xs font-semibold transition ${
                filter === item
                  ? "border-[#4A211F] bg-[#4A211F] text-[#FFFDF8] shadow-sm"
                  : "border-[#E5D8C8] bg-[#FFFDF8] text-[#89796D] hover:border-[#C6A15B] hover:bg-[#EDE3D5] hover:text-[#4A211F]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* HISTORY NOTE */}

        {filter === "History" && (
          <p className="mt-4 rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3 text-xs text-[#89796D]">
            Showing completed bookings and bookings you deleted. Deleting from
            here removes them for good.
          </p>
        )}

        {/* LOADING */}

        {loading && (
          <div className="mt-8 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] py-12 text-center text-sm text-[#89796D]">
            <Icon name="loader-circle" className="mx-auto mb-3 h-6 w-6 animate-spin" />
            Loading bookings from database...
          </div>
        )}

        {/* ERROR */}

        {!loading && loadError && (
          <div className="mt-8 rounded-2xl border border-[#F5DEDA] bg-[#FFFDF8] p-6 text-center">
            <p className="text-sm font-semibold text-[#A64D45]">
              Unable to load bookings.
            </p>

            <p className="mt-2 text-xs text-[#89796D]">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => loadBookings()}
              className="mt-4 rounded-lg bg-[#4A211F] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* BOOKING CARDS */}

        {!loading && !loadError && (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">

            {visible.map((booking) => {
              const unit = booking.unit || "Ticket";
              const inHistory = isInHistory(booking);

              return (
                <article
                  key={booking.id}
                  className={`rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-4 shadow-[0_4px_16px_rgba(74,33,31,0.06)] transition hover:shadow-[0_6px_18px_rgba(74,33,31,0.10)] ${
                    inHistory ? "opacity-80" : ""
                  }`}
                >

                  <div className="flex items-start justify-between gap-3">

                    <div className="min-w-0">

                      <p className="text-[11px] font-bold text-[#6B382B]">
                        #{booking.id}
                      </p>

                      <h2 className="mt-1 text-sm font-bold text-[#42332D] md:text-base">
                        {booking.title}
                      </h2>

                      <p className="mt-2 flex items-center gap-2 text-[11px] text-[#89796D] md:text-xs">
                        <Icon name="calendar" className="h-3.5 w-3.5 shrink-0 text-[#6B382B]" />
                        {displayDate(booking)}
                      </p>

                      <p className="mt-1.5 flex items-center gap-2 text-[11px] text-[#89796D] md:text-xs">
                        <Icon name="pin" className="h-3.5 w-3.5 shrink-0 text-[#6B382B]" />
                        <span className="truncate">{booking.location}</span>
                      </p>

                      <p className="mt-1.5 flex items-center gap-2 text-[11px] text-[#89796D] md:text-xs">
                        <Icon name="profile" className="h-3.5 w-3.5 shrink-0 text-[#6B382B]" />
                        {booking.tickets}{" "}
                        {booking.tickets === 1 ? unit : unit + "s"}
                      </p>

                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-3">

                      <span
                        className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                          STATUS_STYLES[booking.status] ||
                          "bg-[#EDE3D5] text-[#6B382B]"
                        }`}
                      >
                        {booking.status}
                      </span>

                      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5D8C8] bg-[#EDE3D5] text-sm font-extrabold text-[#4A211F]">
                        {booking.initials || initialsOf(booking.name)}
                      </span>

                    </div>
                  </div>

                  {/* ACTIONS */}

                  <div className="mt-3 flex justify-end gap-2 border-t border-[#E5D8C8] pt-3">

                    {booking.archived && (
                      <button
                        type="button"
                        onClick={() => restoreBooking(booking)}
                        className="flex items-center gap-1.5 rounded-md bg-[#E2EBDD] px-3 py-1.5 text-[11px] font-semibold text-[#496B45] transition hover:bg-[#D4E3D0]"
                      >
                        Restore
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEdit(booking)}
                      className="flex items-center gap-1.5 rounded-md bg-[#EDE3D5] px-3 py-1.5 text-[11px] font-semibold text-[#6B382B] transition hover:bg-[#E5D8C8]"
                    >
                      <Icon name="edit" className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(booking)}
                      className="flex items-center gap-1.5 rounded-md bg-[#F5DEDA] px-3 py-1.5 text-[11px] font-semibold text-[#A64D45] transition hover:bg-[#EFD0CA]"
                    >
                      <Icon name="trash" className="h-3.5 w-3.5" />
                      {inHistory ? "Delete forever" : "Delete"}
                    </button>

                  </div>
                </article>
              );
            })}

          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !loadError && visible.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-[#D8C8B6] bg-[#FFFDF8] py-12 text-center text-sm text-[#89796D]">
            {filter === "History"
              ? "No past bookings yet."
              : "No bookings found."}
          </p>
        )}

      </div>

      {/* EDIT MODAL */}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241512]/50 p-3">

          <form
            onSubmit={handleSave}
            noValidate
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-xl"
          >

            <div className="mb-4 flex items-center justify-between">

              <h2 className="text-base font-extrabold text-[#4A211F]">
                Edit Booking
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                disabled={saving}
                className="text-[#89796D] transition hover:text-[#4A211F]"
              >
                <Icon name="x" className="h-5 w-5" />
              </button>

            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* EVENT NAME */}

              <div className="sm:col-span-2">

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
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

              {/* CUSTOMER NAME */}

              <div className="sm:col-span-2">

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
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
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.name}
                  </p>
                )}

              </div>

              {/* DATE */}

              <div>

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Date
                </label>

                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => updateField("date", e.target.value)}
                  className={inputClass}
                />

                {errors.date && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.date}
                  </p>
                )}

              </div>

              {/* GUESTS */}

              <div>

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Guests / Tickets
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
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

              {/* START TIME */}

              <div>

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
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

              {/* END TIME */}

              <div>

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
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

              {/* LOCATION */}

              <div>

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Location
                </label>

                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className={inputClass}
                />

              </div>

              {/* STATUS */}

              <div>

                <label className="mb-1 block text-xs font-bold text-[#42332D]">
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

            {/* MODAL BUTTONS */}

            <div className="mt-6 flex gap-2">

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="flex-1 rounded-lg border border-[#E5D8C8] py-2.5 text-xs font-semibold text-[#89796D] transition hover:bg-[#EDE3D5] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex-1 rounded-lg bg-[#4A211F] py-2.5 text-xs font-semibold text-[#FFFDF8] transition hover:bg-[#6B382B] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241512]/50 p-3">

          <div className="w-full max-w-sm rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-xl">

            <h2 className="text-base font-extrabold text-[#4A211F]">
              {deletingFromHistory
                ? "Delete permanently?"
                : "Delete booking?"}
            </h2>

            <p className="mt-2 text-sm text-[#89796D]">

              {deletingFromHistory
                ? "You are about to permanently delete "
                : "You are about to delete "}

              <strong className="text-[#42332D]">
                {deleteTarget.title}
              </strong>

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
                disabled={deleting}
                className="flex-1 rounded-lg border border-[#E5D8C8] py-2.5 text-xs font-semibold text-[#89796D] transition hover:bg-[#EDE3D5]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 rounded-lg bg-[#A64D45] py-2.5 text-xs font-semibold text-white transition hover:bg-[#873B35] disabled:opacity-50"
              >
                {deleting
                  ? "Processing..."
                  : deletingFromHistory
                    ? "Delete forever"
                    : "Delete"}
              </button>

            </div>

          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">

        {NAV.map((item) => {
          const active = item.href === "/bookings";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium ${
                active ? "text-[#4A211F]" : "text-[#89796D]"
              }`}
            >
              <Icon
                name={item.icon}
                className={`h-6 w-6 ${active ? "text-[#4A211F]" : ""}`}
              />

              {item.label}
            </Link>
          );
        })}

      </nav>

    </main>
  );
}
