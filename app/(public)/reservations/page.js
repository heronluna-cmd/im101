"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";

const NAV = [
  { href: "/homepage", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

const SERVICE_TYPES = [
  "Birthday",
  "Wedding",
  "Debut",
  "Christmas",
  "New Year",
  "Corporate Event",
  "Seminar / Conference",
  "Other",
];

// Eventique Hall packages
const PACKAGES = [
  {
    id: 1,
    name: "Venue Only",
    pax: 70,
    price: 9950,
    inclusions: [
      "Enjoy 4 hours in our air-conditioned function hall",
      "Beautifully arranged tables and chairs",
      "Exclusive VIP setup for 20 guests with premium seating",
      "High-quality sound and lighting system",
      "FREE use of projector or big monitor",
      "FREE use of laptop",
    ],
  },
  {
    id: 2,
    name: "All-In Package",
    pax: 60,
    price: 49950,
    inclusions: [
      "Air-conditioned venue (4 hours – Eventique Hall)",
      "Complete buffet setup with attentive and friendly wait staff",
      "Stage decoration designed according to your chosen theme",
      "Aesthetic tables and chairs setup",
      "Elegant VIP tables and chairs for 20 guests",
      "Professional sound and lighting system",
      "Complimentary use of projector or large-screen monitor with laptop",
      "Engaging event host and lively music spinner",
      "Customized 2-tier cake designed to match your theme",
      "Dedicated on-the-day event coordinator",
    ],
  },
];

const QUICK_LINKS = ["About", "Services", "Packages", "Venues", "Contact"];

const INITIAL_FORM = {
  name: "",
  phone: "",
  email: "",
  date: "",
  startTime: "",
  endTime: "",
  serviceType: "Birthday",
  otherService: "",
  guests: "",
  description: "",
};

function peso(value) {
  return "₱" + Number(value).toLocaleString("en-US");
}

function FieldIcon({ name }) {
  return <Icon name={name} className="h-4 w-4 shrink-0 text-gray-500" />;
}

export default function ReservationPage() {
  const router = useRouter();
  const [form, setForm] = useState(INITIAL_FORM);
  const [packageId, setPackageId] = useState(1);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [newsletter, setNewsletter] = useState("");

  // safe even if otherService is missing from an older form state
  const otherText = (form.otherService || "").trim();

  const chosenPackage = PACKAGES.find((p) => p.id === packageId);
  const overCapacity =
    chosenPackage &&
    form.guests &&
    Number(form.guests) > chosenPackage.pax;

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    const found = {};

    if (!form.name.trim()) found.name = "Full name is required.";
    if (!form.phone.trim()) found.phone = "Phone number is required.";

    if (!form.email.trim()) found.email = "Email is required.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      found.email = "Enter a valid email.";

    if (!form.date) {
      found.date = "Pick a date.";
    } else {
      const picked = new Date(form.date + "T00:00:00");
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (picked < today) found.date = "Date cannot be in the past.";
    }

    if (!form.startTime) found.startTime = "Pick a start time.";
    if (!form.endTime) found.endTime = "Pick an end time.";

    if (form.startTime && form.endTime && form.endTime <= form.startTime)
      found.endTime = "End time must be after start time.";

    if (!form.guests || Number(form.guests) < 1)
      found.guests = "Enter number of guests.";

    if (form.serviceType === "Other" && !otherText)
      found.otherService = "Please specify your event type.";

    return found;
  }

  function handleSubmit(e) {
    e.preventDefault();

    const found = validate();
    setErrors(found);

    if (Object.keys(found).length > 0) return;

    const selected = PACKAGES.find((p) => p.id === packageId);

    const eventLabel =
      form.serviceType === "Other" ? otherText : form.serviceType;

    const reservation = {
      id: "BK-" + new Date().getTime().toString().slice(-6),
      ...form,
      serviceType: eventLabel, // saves the custom text instead of "Other"
      guests: Number(form.guests),
      package: eventLabel + " - " + selected.name,
      price: selected.price,
      status: "Pending",
      createdAt: new Date().toLocaleString(),
    };

    // TODO: Replace with a database (reservation + reservation_detail tables)
    try {
      const saved = JSON.parse(
        localStorage.getItem("eventiqueReservations") || "[]"
      );
      const list = Array.isArray(saved) ? saved : [];

      localStorage.setItem(
        "eventiqueReservations",
        JSON.stringify([reservation, ...list])
      );
      window.dispatchEvent(new Event("eventiqueReservationsChanged"));
    } catch (error) {
      console.error("Unable to save reservation:", error);
    }

    setSubmitted(reservation);
    setForm(INITIAL_FORM);
    setPackageId(1);

    // Go to the Bookings page so the new reservation shows right away
    // (it also appears on the Calendar page). Remove this line to stay here.
    router.push("/bookings");
  }

  const inputBox = (hasError) =>
    `flex items-center gap-2 rounded-lg bg-white px-4 py-3 shadow-md ring-1 focus-within:ring-2 ${
      hasError
        ? "ring-red-300 focus-within:ring-red-400"
        : "ring-gray-100 focus-within:ring-indigo-400"
    }`;

  const inputClass =
    "w-full bg-transparent text-xs outline-none placeholder:text-gray-400";

  return (
    <main className="min-h-screen bg-white text-gray-800">
      {/* TOP NAVBAR (DESKTOP) */}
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
              const active = item.href === "/reservations";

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
      <header className="flex items-center justify-center border-b border-gray-200 bg-white py-4 md:hidden">
        <span className="text-base font-extrabold text-indigo-700">
          Eventique Hall
        </span>
      </header>

      {/* HERO BANNER */}
      <section className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-purple-950 via-purple-900 to-indigo-800 md:h-52">
        <Image
          src="/venues/venue-1.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-30 grayscale"
          priority
        />

        <div className="relative text-center text-white">
          <h1 className="text-2xl font-extrabold uppercase tracking-wide md:text-4xl">
            EVENTIQUE RESERVATION
          </h1>
          <p className="mt-2 text-xs font-semibold md:text-sm">
            <Link href="/homepage" className="hover:underline">
              Home
            </Link>
            <span className="text-purple-300"> / Booking</span>
          </p>
        </div>
      </section>

      {/* RESERVATION FORM */}
      <section id="reserve" className="mx-auto max-w-3xl px-5 pb-20 pt-12">
        <h2 className="text-center text-2xl font-extrabold uppercase tracking-wide text-gray-900 md:text-3xl">
          Reserve our Service
        </h2>
        <p className="mt-2 text-center text-[11px] uppercase tracking-wide text-gray-500 md:text-xs">
           complete the form below
        </p>

        {/* SUCCESS MESSAGE */}
        {submitted && (
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-700 ring-1 ring-green-200">
            <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Reservation submitted!</p>
              <p className="mt-0.5 text-xs">
                Reference <strong>#{submitted.id}</strong> for{" "}
                {submitted.package} on {submitted.date}. Status:{" "}
                <strong>Pending</strong>. Our staff will confirm your booking
                soon.
              </p>
              <Link
                href="/bookings"
                className="mt-2 inline-block text-xs font-bold underline"
              >
                View my bookings
              </Link>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2"
        >
          {/* NAME */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Your Name
            </label>
            <div className={inputBox(errors.name)}>
              <input
                type="text"
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="Full name"
                className={inputClass}
              />
              <FieldIcon name="profile" />
            </div>
            {errors.name && (
              <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>
            )}
          </div>

          {/* PHONE */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Phone Number
            </label>
            <div className={inputBox(errors.phone)}>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                placeholder="Mobile"
                className={inputClass}
              />
              <FieldIcon name="phone" />
            </div>
            {errors.phone && (
              <p className="mt-1 text-[11px] text-red-500">{errors.phone}</p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Email Address
            </label>
            <div className={inputBox(errors.email)}>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                placeholder="Enter Email ID"
                className={inputClass}
              />
              <FieldIcon name="mail" />
            </div>
            {errors.email && (
              <p className="mt-1 text-[11px] text-red-500">{errors.email}</p>
            )}
          </div>

          {/* DATE */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Date
            </label>
            <div className={inputBox(errors.date)}>
              <input
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                className={inputClass}
              />
              <FieldIcon name="calendar" />
            </div>
            {errors.date && (
              <p className="mt-1 text-[11px] text-red-500">{errors.date}</p>
            )}
          </div>

          {/* START TIME */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Start Time
            </label>
            <div className={inputBox(errors.startTime)}>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => update("startTime", e.target.value)}
                className={inputClass}
              />
              <FieldIcon name="clock" />
            </div>
            {errors.startTime && (
              <p className="mt-1 text-[11px] text-red-500">
                {errors.startTime}
              </p>
            )}
          </div>

          {/* END TIME */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              End Time
            </label>
            <div className={inputBox(errors.endTime)}>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => update("endTime", e.target.value)}
                className={inputClass}
              />
              <FieldIcon name="clock" />
            </div>
            {errors.endTime && (
              <p className="mt-1 text-[11px] text-red-500">{errors.endTime}</p>
            )}
          </div>

          {/* SERVICE TYPE */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Service Type
            </label>
            <div className={inputBox(false)}>
              <select
                value={form.serviceType}
                onChange={(e) => {
                  update("serviceType", e.target.value);
                  if (e.target.value !== "Other") update("otherService", "");
                }}
                className={inputClass + " appearance-none"}
              >
                {SERVICE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <Icon
                name="chevron"
                className="h-4 w-4 shrink-0 text-gray-500"
              />
            </div>

            {/* OTHER EVENT TYPE (shows right under the dropdown) */}
            {form.serviceType === "Other" && (
              <div className="mt-3">
                <div className={inputBox(errors.otherService)}>
                  <input
                    type="text"
                    value={form.otherService || ""}
                    onChange={(e) => update("otherService", e.target.value)}
                    placeholder="Specify event type (e.g. Baptism, Reunion)"
                    maxLength={50}
                    autoFocus
                    className={inputClass}
                  />
                </div>
                {errors.otherService && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.otherService}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* GUESTS */}
          <div>
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Guests
            </label>
            <div className={inputBox(errors.guests)}>
              <input
                type="number"
                min="1"
                value={form.guests}
                onChange={(e) => update("guests", e.target.value)}
                placeholder="Number of guests"
                className={inputClass}
              />
              <FieldIcon name="group" />
            </div>
            {errors.guests && (
              <p className="mt-1 text-[11px] text-red-500">{errors.guests}</p>
            )}
          </div>

          {/* PACKAGES */}
          <div className="md:col-span-2">
            <label className="mb-3 block text-xs font-bold text-gray-900">
              Choose a Package
            </label>

            <div
              role="radiogroup"
              aria-label="Choose a package"
              className="grid grid-cols-1 gap-4 md:grid-cols-2"
            >
              {PACKAGES.map((pack) => {
                const selected = packageId === pack.id;

                return (
                  <button
                    key={pack.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPackageId(pack.id)}
                    className={`flex flex-col rounded-2xl bg-white p-5 text-left shadow-md ring-1 transition ${
                      selected
                        ? "ring-2 ring-indigo-500 shadow-lg"
                        : "ring-gray-100 hover:ring-purple-300"
                    }`}
                  >
                    <span className="text-sm font-extrabold uppercase tracking-[0.2em] text-gray-900">
                      {pack.name}
                    </span>
                    <span className="mt-1 text-[11px] italic text-gray-500">
                      Up to {pack.pax} pax
                    </span>

                    <ul className="mt-4 flex-1 space-y-2">
                      {pack.inclusions.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-[11px] leading-snug text-gray-600"
                        >
                          <Icon
                            name="check"
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <span className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="text-xl font-extrabold text-indigo-900">
                        {peso(pack.price)}
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                          selected
                            ? "border-indigo-700"
                            : "border-gray-300"
                        }`}
                      >
                        {selected && (
                          <span className="h-2.5 w-2.5 rounded-full bg-indigo-700" />
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {overCapacity && (
              <p className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-[11px] text-orange-600">
                {chosenPackage.name} fits up to {chosenPackage.pax} guests.
                You entered {form.guests}. Please check your guest count or
                talk to our staff.
              </p>
            )}
          </div>

          {/* DESCRIPTION */}
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-bold text-gray-900">
              Description
            </label>
            <div className="relative rounded-lg bg-gray-100 p-4 shadow-sm">
              <textarea
                rows={5}
                maxLength={1000}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Type here ..."
                className="w-full resize-none bg-transparent text-xs outline-none placeholder:text-gray-500"
              />
              <span className="absolute bottom-2 right-3 text-[10px] text-gray-500">
                {form.description.length}/1000
              </span>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="flex justify-center md:col-span-2">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-full bg-indigo-700 px-8 py-3 text-[11px] font-bold uppercase tracking-wide text-white shadow-lg transition hover:bg-indigo-800"
            >
              Book a Reservation
              <Icon name="next" className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </section>

      {/* CONTACT US */}
      <section className="bg-gray-50 px-5 py-14">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-2xl font-extrabold uppercase tracking-wide text-gray-900 md:text-3xl">
            Contact Us
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-xs text-gray-500">
            Have questions about your event? Reach out to the Eventique Hall
            team and we will gladly help you plan.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: "mail",
                title: "Write Us",
                lines: ["eventiquehall@gmail.com"],
              },
              {
                icon: "phone",
                title: "Call Us",
                lines: ["+63 900 000 0000", "+63 900 000 0001"],
              },
              {
                icon: "pin",
                title: "Visit Us",
                lines: ["Eventique Hall Events Place", "Davao City, Philippines"],
              },
            ].map((item) => (
              <div key={item.title} className="flex flex-col items-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 text-indigo-700">
                  <Icon name={item.icon} className="h-8 w-8" />
                </span>
                <h3 className="mt-4 text-sm font-extrabold text-gray-900">
                  {item.title}
                </h3>
                {item.lines.map((line) => (
                  <p key={line} className="mt-2 text-xs text-gray-500">
                    {line}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 px-5 pb-24 pt-12 text-gray-300 md:pb-10">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <p className="text-lg font-extrabold text-white">Eventique Hall</p>
            <p className="mt-3 text-[11px] leading-relaxed text-gray-400">
              Eventique Hall Events Place offers space and services for
              celebrations, meetings, and gatherings. Reserve your event online
              and let us take care of the rest.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-white">
              Quick Links
            </h4>
            <ul className="mt-3 space-y-2 text-[11px]">
              {QUICK_LINKS.map((link) => (
                <li key={link}>{link}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-white">
              Opening Hours
            </h4>
            <ul className="mt-3 space-y-3 text-[11px]">
              <li>
                Monday - Saturday
                <span className="block font-bold text-purple-300">
                  08:00 am - 11:00 pm
                </span>
              </li>
              <li>
                Sunday
                <span className="block font-bold text-purple-300">
                  By appointment
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-white">
              Newsletter
            </h4>
            <div className="mt-3 flex overflow-hidden rounded-md bg-white">
              <input
                type="email"
                value={newsletter}
                onChange={(e) => setNewsletter(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3 py-2 text-[11px] text-gray-800 outline-none"
              />
              <button
                type="button"
                aria-label="Subscribe"
                className="flex w-10 shrink-0 items-center justify-center bg-indigo-700 text-white hover:bg-indigo-800"
              >
                <Icon name="send" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl border-t border-dashed border-gray-600 pt-5 text-[11px] text-gray-500">
          © 2026 Eventique Hall Events Place. All rights reserved.
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-gray-200 bg-white px-3 py-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/reservations";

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