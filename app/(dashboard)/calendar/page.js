
"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import EventImage from "@/components/event-image";
import { EVENT_TYPES, TYPE_NAMES } from "@/lib/constants/eventTypes";
import {
  buildBookings,
  getServerSnapshot as getBookingsServerSnapshot,
  getSnapshot as getBookingsSnapshot,
  isActiveBooking,
  persist,
  subscribe as subscribeBookings,
  to12h,
} from "@/lib/constants/bookingStore";

// Totoong petsa ngayon
const TODAY = new Date();

// Para sa mga event na ina-add mismo sa Calendar page
const EVENTS_KEY = "eventiqueCalendarEvents";
const CHANGE_EVENT = "eventique-storage-change";

const EMPTY_FORM = {
  title: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  type: "Other",
};

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const NAV = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

/* ---------- localStorage store para sa custom events ---------- */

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

function saveEvents(list) {
  try {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch (error) {
    console.error("Unable to save events:", error);
  }
}

/* ---------- helpers ---------- */

function timeRange(event) {
  return (
    to12h(event.startTime) + (event.endTime ? " - " + to12h(event.endTime) : "")
  );
}

// Booking -> calendar event (read-only dito; i-manage sa Bookings page)
function bookingToEvent(b) {
  return {
    id: b.id,
    title: b.title,
    date: b.date,
    startTime: b.startTime,
    endTime: b.endTime || "",
    location: b.location,
    type: EVENT_TYPES[b.type] ? b.type : "Other",
    source: "booking",
  };
}

function dateKey(d) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function groupLabel(key) {
  const date = parseKey(key);
  const base = new Date(
    TODAY.getFullYear(),
    TODAY.getMonth(),
    TODAY.getDate()
  );
  const diff = Math.round((date - base) / 86400000);
  const text = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (diff === 0) return "Today • " + text;
  if (diff === 1) return "Tomorrow • " + text;
  return text;
}

const inputClass =
  "w-full rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2.5 text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15";

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-xs font-bold text-[#42332D]">
          {label}
        </span>
        {children}
      </label>
      {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

function SvgIcon({ children, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export default function CalendarPage() {
  const [viewDate, setViewDate] = useState(
    new Date(TODAY.getFullYear(), TODAY.getMonth(), 1)
  );
  const [selected, setSelected] = useState(null);

  // CRUD state (para sa custom events)
  const [modal, setModal] = useState(null); // null | { mode: "create" | "edit", id }
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [toDelete, setToDelete] = useState(null);

  const eventsRaw = useSyncExternalStore(
    subscribeEvents,
    getEventsSnapshot,
    getEventsServerSnapshot
  );
  const bookingsSnapshot = useSyncExternalStore(
    subscribeBookings,
    getBookingsSnapshot,
    getBookingsServerSnapshot
  );

  // Events na ina-add sa Calendar (pwedeng i-edit/delete dito)
  const customEvents = useMemo(() => {
    if (eventsRaw === null) return [];
    try {
      const parsed = JSON.parse(eventsRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [eventsRaw]);

  // Bookings: kapag na-delete sa Bookings page, mawawala rin dito
  const allBookings = useMemo(
    () => buildBookings(bookingsSnapshot),
    [bookingsSnapshot]
  );

  const bookingEvents = useMemo(
    () =>
      allBookings
        .filter((b) => b.date && isActiveBooking(b))
        .map(bookingToEvent),
    [allBookings]
  );

  const allEvents = useMemo(
    () => [...customEvents, ...bookingEvents],
    [customEvents, bookingEvents]
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const cells = Array.from({ length: totalCells }, (_, i) => {
    const dayNum = i - firstDay + 1;
    return {
      date: new Date(year, month, dayNum),
      current: dayNum >= 1 && dayNum <= daysInMonth,
    };
  });

  const eventDays = new Set(allEvents.map((e) => e.date));
  const todayKey = dateKey(TODAY);

  // Events na ipapakita: napiling araw, o lahat ng susunod na events
  const visibleEvents = allEvents
    .filter((e) => (selected ? e.date === selected : e.date >= todayKey))
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.startTime || "").localeCompare(b.startTime || "")
    );

  const groups = visibleEvents.reduce((acc, e) => {
    (acc[e.date] = acc[e.date] || []).push(e);
    return acc;
  }, {});

  function changeMonth(amount) {
    setViewDate(new Date(year, month + amount, 1));
    setSelected(null);
  }

  function pickDay(cell) {
    const key = dateKey(cell.date);
    setSelected((current) => (current === key ? null : key));
  }

  /* ---------- CREATE / UPDATE / DELETE ---------- */

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, date: selected || todayKey });
    setErrors({});
    setModal({ mode: "create" });
  }

  function openEdit(event) {
    setForm({
      title: event.title,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      location: event.location,
      type: event.type,
    });
    setErrors({});
    setModal({ mode: "edit", id: event.id });
  }

  function closeModal() {
    setModal(null);
    setErrors({});
  }

  function validate() {
    const found = {};

    if (!form.title.trim()) found.title = "Event title is required.";
    if (!form.date) found.date = "Pick a date.";
    if (!form.startTime) found.startTime = "Pick a start time.";
    if (!form.endTime) found.endTime = "Pick an end time.";
    if (form.startTime && form.endTime && form.endTime <= form.startTime)
      found.endTime = "End time must be after start time.";
    if (!form.location.trim()) found.location = "Location is required.";

    return found;
  }

  function handleSave(e) {
    e.preventDefault();

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const data = {
      title: form.title.trim(),
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      location: form.location.trim(),
      type: form.type,
    };

    const next =
      modal.mode === "edit"
        ? customEvents.map((ev) =>
            ev.id === modal.id ? { ...ev, ...data } : ev
          )
        : [...customEvents, { id: "EV-" + Date.now(), ...data }];

    saveEvents(next);

    // Ipakita agad ang araw ng na-save na event
    const [y, m] = form.date.split("-").map(Number);
    setViewDate(new Date(y, m - 1, 1));
    setSelected(form.date);
    closeModal();
  }

  function confirmDelete() {
    if (toDelete.source === "booking") {
      // ilipat sa History sa Bookings (mawawala sa Calendar at Dashboard)
      persist(
        allBookings.map((b) =>
          b.id === toDelete.id ? { ...b, archived: true } : b
        )
      );
    } else {
      saveEvents(customEvents.filter((ev) => ev.id !== toDelete.id));
    }
    setToDelete(null);
  }

  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#F4EBDD]">
      {/* DESKTOP TOP NAVBAR */}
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
              const active = item.href === "/calendar";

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
      <header className="flex items-center justify-between border-b border-[#E5D8C8] bg-[#FFFDF8] px-5 py-4 md:hidden">
        <button
          type="button"
          aria-label="Menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDE3D5] text-[#4A211F]"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-bold text-[#4A211F]">Calendar</h1>

        <span className="h-10 w-10" />
      </header>

      {/* PAGE CONTENT */}
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-10">
        {/* PAGE TITLE (DESKTOP) */}
        <div className="mb-6 hidden md:block">
          <h1 className="text-3xl font-extrabold text-[#4A211F]">Calendar</h1>
          <p className="mt-1 text-sm text-[#89796D]">
            Browse your events by date. Click a day to see what is scheduled,
            or add, edit and delete events.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8">
          {/* CALENDAR CARD */}
          <section className="self-start rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-4 shadow-[0_4px_16px_rgba(74,33,31,0.07)] md:p-6">
            {/* MONTH SWITCHER */}
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4A211F] transition hover:bg-[#EDE3D5]"
              >
                <Icon name="back" className="h-5 w-5" />
              </button>

              <h2 className="text-base font-bold text-[#4A211F] md:text-lg">
                {monthLabel}
              </h2>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4A211F] transition hover:bg-[#EDE3D5]"
              >
                <Icon name="next" className="h-5 w-5" />
              </button>
            </div>

            {/* WEEKDAYS */}
            <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[#89796D] md:text-xs">
              {WEEKDAYS.map((day) => (
                <span key={day} className="py-2">
                  {day}
                </span>
              ))}
            </div>

            {/* DAYS */}
            <div className="grid grid-cols-7 gap-y-2 text-center md:gap-y-3">
              {cells.map((cell) => {
                const key = dateKey(cell.date);
                const hasEvent = eventDays.has(key);
                // Ang bilog ay para lang sa araw na may event (mawawala kung na-delete lahat)
                const highlighted = cell.current && hasEvent;
                const isToday = cell.current && key === todayKey;
                const isSelected = selected === key;

                return (
                  <button
                    key={key + (cell.current ? "" : "-out")}
                    type="button"
                    onClick={() => pickDay(cell)}
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition md:h-12 md:w-12 md:text-sm ${
                      highlighted
                        ? "bg-[#4A211F] text-[#FFFDF8] hover:bg-[#6B382B]"
                        : isToday
                        ? "text-[#4A211F] underline underline-offset-4 hover:bg-[#EDE3D5]"
                        : cell.current
                        ? "text-[#42332D] hover:bg-[#EDE3D5]"
                        : "text-[#C7BDB2] hover:bg-[#F4EBDD]"
                    } ${
                      isSelected
                        ? "ring-2 ring-[#C6A15B] ring-offset-2 ring-offset-[#FFFDF8]"
                        : ""
                    }`}
                  >
                    {cell.date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* LEGEND */}
            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#E5D8C8] pt-4 text-xs text-[#89796D]">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-[#4A211F]" />
                Has event
              </span>
              <span className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#4A211F] underline underline-offset-4">
                  {TODAY.getDate()}
                </span>
                Today
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full ring-2 ring-[#C6A15B]" />
                Selected day
              </span>
            </div>
          </section>

          {/* EVENTS PANEL */}
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#4A211F]">
                {selected
                  ? "Events on " +
                    parseKey(selected).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                    })
                  : "Upcoming Events"}
              </h2>

              <div className="flex items-center gap-3">
                {selected && (
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="text-xs font-semibold text-[#6B382B] hover:underline"
                  >
                    Show all
                  </button>
                )}

                <button
                  type="button"
                  onClick={openCreate}
                  className="flex items-center gap-1.5 rounded-full bg-[#4A211F] px-4 py-2 text-xs font-bold text-[#FFFDF8] shadow-md transition hover:bg-[#6B382B]"
                >
                  <SvgIcon className="h-4 w-4">
                    <path d="M12 5v14M5 12h14" />
                  </SvgIcon>
                  Add Event
                </button>
              </div>
            </div>

            <div className="space-y-5">
              {Object.keys(groups).length === 0 && (
                <div className="rounded-2xl border border-dashed border-[#D8C8B6] bg-[#FFFDF8] py-12 text-center">
                  <p className="text-sm text-[#89796D]">
                    {selected ? "No events on this day." : "No upcoming events."}
                  </p>
                  {selected && (
                    <button
                      type="button"
                      onClick={openCreate}
                      className="mt-3 text-xs font-bold text-[#6B382B] hover:underline"
                    >
                      + Add an event on this day
                    </button>
                  )}
                </div>
              )}

              {Object.entries(groups).map(([key, events]) => (
                <div key={key}>
                  {!selected && (
                    <h3 className="mb-2 px-1 text-xs font-bold text-[#6B382B] md:text-sm">
                      {groupLabel(key)}
                    </h3>
                  )}

                  <div className="space-y-3">
                    {events.map((event) => {
                      const date = parseKey(event.date);

                      return (
                        <article
                          key={event.id}
                          className="flex items-center gap-3 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-3 shadow-[0_3px_12px_rgba(74,33,31,0.05)] transition hover:shadow-[0_5px_16px_rgba(74,33,31,0.09)]"
                        >
                          {/* IMAGE */}
                          <EventImage
                            type={event.type}
                            className="h-24 w-24 rounded-xl md:h-28 md:w-32"
                          />

                          {/* DATE BLOCK */}
                          <div className="flex h-24 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#EDE3D5] text-[#6B382B] md:h-28 md:w-16">
                            <span className="text-[10px] md:text-xs">
                              {date.toLocaleDateString("en-US", {
                                month: "short",
                              })}
                            </span>
                            <span className="text-xl font-extrabold text-[#4A211F] md:text-2xl">
                              {date.getDate()}
                            </span>
                            <span className="text-[10px] md:text-xs">
                              {date.toLocaleDateString("en-US", {
                                weekday: "short",
                              })}
                            </span>
                          </div>

                          {/* DETAILS */}
                          <div className="min-w-0 flex-1">
                            <h4 className="text-sm font-bold text-[#42332D] md:text-base">
                              {event.title}
                            </h4>

                            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#89796D] md:text-xs">
                              <Icon
                                name="clock"
                                className="h-3.5 w-3.5 shrink-0"
                              />
                              {timeRange(event)}
                            </p>

                            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-[#89796D] md:text-xs">
                              <Icon
                                name="pin"
                                className="h-3.5 w-3.5 shrink-0"
                              />
                              <span className="truncate">{event.location}</span>
                            </p>
                          </div>

                          {/* ACTIONS */}
                          <div className="flex shrink-0 flex-col gap-1 self-start">
                            {event.source === "booking" ? (
                              <Link
                                href="/bookings"
                                aria-label={"Edit " + event.title + " in Bookings"}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B382B] transition hover:bg-[#EDE3D5]"
                              >
                                <SvgIcon className="h-4 w-4">
                                  <path d="M4 20h4L19 9l-4-4L4 16z" />
                                  <path d="M13.5 6.5l4 4" />
                                </SvgIcon>
                              </Link>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openEdit(event)}
                                aria-label={"Edit " + event.title}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B382B] transition hover:bg-[#EDE3D5]"
                              >
                                <SvgIcon className="h-4 w-4">
                                  <path d="M4 20h4L19 9l-4-4L4 16z" />
                                  <path d="M13.5 6.5l4 4" />
                                </SvgIcon>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setToDelete(event)}
                              aria-label={"Delete " + event.title}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-red-500 transition hover:bg-red-50"
                            >
                              <SvgIcon className="h-4 w-4">
                                <path d="M4 7h16" />
                                <path d="M9 7V4h6v3" />
                                <path d="M6 7l1 13h10l1-13" />
                                <path d="M10 11v6M14 11v6" />
                              </SvgIcon>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#241512]/50 p-4 sm:items-center"
          onClick={closeModal}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-modal-title"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSave}
            noValidate
            className="max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-xl"
          >
            <h2
              id="event-modal-title"
              className="text-lg font-bold text-[#4A211F]"
            >
              {modal.mode === "edit" ? "Edit Event" : "Add Event"}
            </h2>

            <Field label="Event Title" error={errors.title}>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="e.g. Company Anniversary"
                maxLength={60}
                autoFocus
                className={inputClass}
              />
            </Field>

            <Field label="Date" error={errors.date}>
              <input
                type="date"
                value={form.date}
                onChange={(e) => updateField("date", e.target.value)}
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Start Time" error={errors.startTime}>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => updateField("startTime", e.target.value)}
                  className={inputClass}
                />
              </Field>

              <Field label="End Time" error={errors.endTime}>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => updateField("endTime", e.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Location" error={errors.location}>
              <input
                type="text"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                placeholder="e.g. Eventique Hall"
                maxLength={60}
                className={inputClass}
              />
            </Field>

            <Field label="Event Type">
              <select
                value={form.type}
                onChange={(e) => updateField("type", e.target.value)}
                className={inputClass}
              >
                {TYPE_NAMES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#89796D] transition hover:bg-[#EDE3D5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#4A211F] px-5 py-2.5 text-sm font-bold text-[#FFFDF8] transition hover:bg-[#6B382B]"
              >
                {modal.mode === "edit" ? "Save Changes" : "Add Event"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241512]/50 p-4"
          onClick={() => setToDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-xl"
          >
            <h2 id="delete-title" className="text-lg font-bold text-[#4A211F]">
              Delete event?
            </h2>
            <p className="mt-2 text-sm text-[#89796D]">
              {"\""}
              {toDelete.title}
              {"\""}{" "}
              {toDelete.source === "booking"
                ? "will be moved to History in Bookings and removed from the Calendar and Upcoming Events."
                : "will be removed from your calendar. This cannot be undone."}
            </p>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setToDelete(null)}
                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#89796D] transition hover:bg-[#EDE3D5]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-800"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/calendar";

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
