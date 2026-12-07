/* Shared bookings store: ang Bookings, Calendar ug Dashboard tanan
   mo-basa gikan dinhi, mao nga magkauban ang ilang data. */

/* ---------- Sample bookings (panimulang data) ---------- */
export const BOOKINGS = [
  {
    id: "BK-2025-1256",
    title: "Tech Summit 2026",
    type: "Seminar / Conference",
    date: "2026-05-24",
    startTime: "09:00",
    endTime: "",
    location: "Grand Convention Center",
    tickets: 3,
    status: "Confirmed",
    initials: "MC",
  },
  {
    id: "BK-2025-1255",
    title: "Dream Wedding Inspo",
    type: "Wedding",
    date: "2026-05-31",
    startTime: "10:00",
    endTime: "",
    location: "Lakeside Event Venue",
    tickets: 5,
    status: "Pending",
    initials: "AL",
  },
  {
    id: "BK-2025-1254",
    title: "Corporate Networking Night",
    type: "Other",
    date: "2026-05-24",
    startTime: "09:00",
    endTime: "",
    location: "Skyline Lounge",
    tickets: 2,
    status: "Confirmed",
    initials: "HL",
  },
  {
    id: "BK-2025-1253",
    title: "Product Launch Event",
    type: "Product Launch",
    date: "2026-05-25",
    startTime: "11:00",
    endTime: "",
    location: "Innovation Hub",
    tickets: 1,
    status: "Cancelled",
    initials: "RL",
  },
  // PAST BOOKINGS (lalabas sa History)
  {
    id: "BK-2025-1252",
    title: "Annual Company Gala",
    type: "Other",
    date: "2026-04-18",
    startTime: "18:00",
    endTime: "",
    location: "Royale Celebration Hall",
    tickets: 4,
    status: "Completed",
    initials: "JD",
  },
  {
    id: "BK-2025-1251",
    title: "Spring Wedding Reception",
    type: "Wedding",
    date: "2026-04-05",
    startTime: "15:00",
    endTime: "",
    location: "Lakeside Event Venue",
    tickets: 6,
    status: "Completed",
    initials: "MS",
  },
  {
    id: "BK-2025-1250",
    title: "Leadership Seminar",
    type: "Seminar / Conference",
    date: "2026-03-22",
    startTime: "09:00",
    endTime: "",
    location: "Grand Convention Center",
    tickets: 2,
    status: "Completed",
    initials: "KP",
  },
];

/* ---------- Helpers ---------- */

export function to12h(time) {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return (
    String(hour).padStart(2, "0") + ":" + String(m).padStart(2, "0") + " " + suffix
  );
}

// Naa sa History kung Completed na o gi-delete (archived)
export function isInHistory(booking) {
  return booking.status === "Completed" || Boolean(booking.archived);
}

// Ang makita sa Calendar ug Dashboard Upcoming Events:
// dili archived (gi-delete), dili Completed, dili Cancelled
export function isActiveBooking(booking) {
  return (
    !booking.archived &&
    booking.status !== "Completed" &&
    booking.status !== "Cancelled"
  );
}

/* Reservation (galing sa Reservation page) -> Booking */
export function toBooking(r) {
  return {
    id: r.id,
    title: r.package || r.serviceType || "Reservation",
    type: r.serviceType,
    name: r.name || "",
    date: r.date,
    startTime: r.startTime,
    endTime: r.endTime || "",
    location: "Eventique Hall",
    tickets: Number(r.guests) || 1,
    unit: "Guest",
    status: r.status || "Pending",
  };
}

/* ---------- Storage (localStorage) ---------- */

export const STORE_KEY = "eventiqueBookings";
export const LEGACY_KEY = "eventiqueReservations"; // sinusulat ng Reservation page
const CHANGE_EVENTS = ["eventique-bookings-changed", "eventique-storage-change"];
const SEP = "\u0001";

function safeParse(raw) {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function buildBookings(snapshot) {
  const [storedRaw = "", legacyRaw = ""] = snapshot.split(SEP);
  const stored = safeParse(storedRaw);
  const legacy = safeParse(legacyRaw);

  const base = Array.isArray(stored) ? stored : BOOKINGS;
  const known = new Set(base.map((b) => b.id));

  const fromReservations = Array.isArray(legacy)
    ? legacy
        .filter((r) => r.date)
        .map(toBooking)
        .filter((b) => !known.has(b.id))
    : [];

  return [...fromReservations, ...base];
}

export function subscribe(callback) {
  window.addEventListener("storage", callback);
  CHANGE_EVENTS.forEach((name) => window.addEventListener(name, callback));
  return () => {
    window.removeEventListener("storage", callback);
    CHANGE_EVENTS.forEach((name) =>
      window.removeEventListener(name, callback)
    );
  };
}

export function getSnapshot() {
  try {
    return (
      (localStorage.getItem(STORE_KEY) ?? "") +
      SEP +
      (localStorage.getItem(LEGACY_KEY) ?? "")
    );
  } catch {
    return "";
  }
}

export function getServerSnapshot() {
  return "";
}

export function persist(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
    // naisama na sa list ang mga reservation, kaya linisin ang luma
    localStorage.removeItem(LEGACY_KEY);
    CHANGE_EVENTS.forEach((name) => window.dispatchEvent(new Event(name)));
  } catch (error) {
    console.error("Unable to save bookings:", error);
  }
}