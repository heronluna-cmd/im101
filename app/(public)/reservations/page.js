"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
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

// Preserve the original package inclusions and capacities.
// Package names and prices now come directly from MySQL.
const PACKAGE_DETAILS = {
  1: {
    pax: 70,
    inclusions: [
      "Enjoy 4 hours in our air-conditioned function hall",
      "Beautifully arranged tables and chairs",
      "Exclusive VIP setup for 20 guests with premium seating",
      "High-quality sound and lighting system",
      "FREE use of projector or big monitor",
      "FREE use of laptop",
    ],
  },
  2: {
    pax: 60,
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
};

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
  return (
    <Icon
      name={name}
      className="h-4 w-4 shrink-0 text-[#89796D]"
    />
  );
}

export default function ReservationPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [services, setServices] = useState([]);
  const [packageId, setPackageId] = useState(1);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);
  const [newsletter, setNewsletter] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");

  // Load available services directly from the database through the API.
  useEffect(() => {
    async function loadServices() {
      try {
        setServicesLoading(true);
        setServicesError("");

        const response = await fetch("/api/services");
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load services.");
        }

        const availableServices = data.services.filter(
          (service) => service.availabilityStatus === "Available"
        );

        setServices(availableServices);

        setPackageId((currentId) => {
          const stillAvailable = availableServices.some(
            (service) => service.serviceId === currentId
          );

          return stillAvailable
            ? currentId
            : availableServices[0]?.serviceId || null;
        });
      } catch (error) {
        console.error("Loading services failed:", error);
        setServicesError(
          error.message || "Unable to load services."
        );
      } finally {
        setServicesLoading(false);
      }
    }

    loadServices();
  }, []);

  const otherText = (form.otherService || "").trim();

  const chosenPackage = services.find(
    (service) => service.serviceId === packageId
  );

  const chosenPackageDetails = chosenPackage
    ? PACKAGE_DETAILS[chosenPackage.serviceId]
    : null;

  const overCapacity =
    chosenPackageDetails?.pax &&
    form.guests &&
    Number(form.guests) > chosenPackageDetails.pax;

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSubmitError("");
  }

  function validate() {
    const found = {};

    if (!form.name.trim()) {
      found.name = "Full name is required.";
    }

    if (!form.phone.trim()) {
      found.phone = "Phone number is required.";
    }

    if (!form.email.trim()) {
      found.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      found.email = "Enter a valid email.";
    }

    if (!form.date) {
      found.date = "Pick a date.";
    } else {
      const picked = new Date(form.date + "T00:00:00");
      const today = new Date();

      today.setHours(0, 0, 0, 0);

      if (picked < today) {
        found.date = "Date cannot be in the past.";
      }
    }

    if (!form.startTime) {
      found.startTime = "Pick a start time.";
    }

    if (!form.endTime) {
      found.endTime = "Pick an end time.";
    }

    if (
      form.startTime &&
      form.endTime &&
      form.endTime <= form.startTime
    ) {
      found.endTime = "End time must be after start time.";
    }

    if (!form.guests || Number(form.guests) < 1) {
      found.guests = "Enter number of guests.";
    } else if (!Number.isInteger(Number(form.guests))) {
      found.guests = "Enter a valid whole number of guests.";
    }

    if (overCapacity) {
      found.guests =
        `${chosenPackage.serviceName} only accommodates up to ${chosenPackageDetails.pax} guests.`;
    }

    if (form.serviceType === "Other" && !otherText) {
      found.otherService = "Please specify your event type.";
    }

    if (!chosenPackage) {
      found.package = "Please select an available service.";
    }

    return found;
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (isSubmitting) return;

    const found = validate();

    setErrors(found);
    setSubmitError("");

    if (Object.keys(found).length > 0) {
      return;
    }

    setIsSubmitting(true);

    const eventLabel =
      form.serviceType === "Other"
        ? otherText
        : form.serviceType;

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          serviceType: eventLabel,
          guests: Number(form.guests),
          description: form.description.trim(),
          packageId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to submit your reservation."
        );
      }

      const savedReservation = {
        id: data.reservation.reservationId,
        reference: `BK-${String(data.reservation.reservationId).padStart(6, "0")}`,
        name: form.name.trim(),
        email: form.email.trim(),
        date: form.date,
        serviceType: eventLabel,
        guests: Number(form.guests),
        package: data.reservation.serviceName,
        price: data.reservation.totalAmount,
        status: data.reservation.status,
      };

      setSubmitted(savedReservation);
      setForm(INITIAL_FORM);
      setPackageId(services[0]?.serviceId || null);
      setErrors({});
    } catch (error) {
      console.error("Reservation submission failed:", error);

      setSubmitError(
        error.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputBox = (hasError) =>
    `flex items-center gap-2 rounded-lg bg-[#FFFDF8] px-4 py-3 shadow-sm ring-1 focus-within:ring-2 ${
      hasError
        ? "ring-red-300 focus-within:ring-red-400"
        : "ring-[#E5D8C8] focus-within:ring-[#C6A15B]"
    }`;

  const inputClass =
    "w-full bg-transparent text-xs text-[#42332D] outline-none placeholder:text-[#B8A99B]";

  return (
    <main className="min-h-screen bg-[#F4EBDD] text-[#42332D]">
      {/* TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-[#E5D8C8] bg-[#FFFDF8] md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link
            href="/homepage"
            className="text-lg font-extrabold text-[#4A211F]"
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
                      ? "bg-[#EDE3D5] text-[#4A211F]"
                      : "text-[#6B5B50] hover:bg-[#EDE3D5]"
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
      <header className="flex items-center justify-center border-b border-[#E5D8C8] bg-[#FFFDF8] py-4 md:hidden">
        <span className="text-base font-extrabold text-[#4A211F]">
          Eventique Hall
        </span>
      </header>

      {/* HERO TITLE */}
      <section className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-[#2B1716] via-[#4A211F] to-[#6B382B] md:h-52">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 50% 20%, rgba(198,161,91,.9), transparent 38%)" }} />

        <div className="relative text-center text-white">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.35em] text-[#E7C98A]">
            Eventique Hall
          </p>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide md:text-4xl">
            Reservation
          </h1>

          <p className="mt-3 text-xs font-semibold md:text-sm">
            <Link href="/homepage" className="hover:underline">
              Home
            </Link>
            <span className="text-[#E7C98A]"> / Reservation</span>
          </p>
        </div>
      </section>

      {/* RESERVATION FORM */}
      <section
        id="reserve"
        className="mx-auto max-w-3xl px-5 pb-20 pt-12"
      >
        <h2 className="text-center text-2xl font-extrabold uppercase tracking-wide text-[#4A211F] md:text-3xl">
          Reserve our Service
        </h2>

        <p className="mt-2 text-center text-[11px] uppercase tracking-wide text-[#89796D] md:text-xs">
          complete the form below
        </p>

        {/* SUCCESS MESSAGE */}
        {submitted && (
          <div className="mt-6 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-700 ring-1 ring-green-200">
            <Icon name="check" className="mt-0.5 h-5 w-5 shrink-0" />

            <div>
              <p className="font-bold">
                Reservation submitted successfully!
              </p>

              <p className="mt-0.5 text-xs">
                Your reference number is{" "}
                <strong>{submitted.reference}</strong>.
                Your {submitted.package} reservation for{" "}
                {submitted.date} has been saved.
                Status: <strong>{submitted.status}</strong>.
                Our staff will confirm your booking soon.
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

        {/* DATABASE ERROR MESSAGE */}
        {submitError && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-xs text-red-700 ring-1 ring-red-200">
            <p className="font-bold">Reservation could not be submitted.</p>
            <p className="mt-1">{submitError}</p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2"
        >
          {/* NAME */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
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
              <p className="mt-1 text-[11px] text-red-500">
                {errors.name}
              </p>
            )}
          </div>

          {/* PHONE */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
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
              <p className="mt-1 text-[11px] text-red-500">
                {errors.phone}
              </p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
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
              <p className="mt-1 text-[11px] text-red-500">
                {errors.email}
              </p>
            )}
          </div>

          {/* DATE */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
              Date
            </label>

            <div className={inputBox(errors.date)}>
              <input
                type="date"
                value={form.date}
                onChange={(e) => update("date", e.target.value)}
                min={new Date().toLocaleDateString("en-CA")}
                className={inputClass}
              />
              <FieldIcon name="calendar" />
            </div>

            {errors.date && (
              <p className="mt-1 text-[11px] text-red-500">
                {errors.date}
              </p>
            )}
          </div>

          {/* START TIME */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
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
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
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
              <p className="mt-1 text-[11px] text-red-500">
                {errors.endTime}
              </p>
            )}
          </div>

          {/* SERVICE TYPE */}
          <div>
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
              Service Type
            </label>

            <div className={inputBox(false)}>
              <select
                value={form.serviceType}
                onChange={(e) => {
                  update("serviceType", e.target.value);

                  if (e.target.value !== "Other") {
                    update("otherService", "");
                  }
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
                className="h-4 w-4 shrink-0 text-[#89796D]"
              />
            </div>

            {form.serviceType === "Other" && (
              <div className="mt-3">
                <div className={inputBox(errors.otherService)}>
                  <input
                    type="text"
                    value={form.otherService || ""}
                    onChange={(e) =>
                      update("otherService", e.target.value)
                    }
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
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
              Guests
            </label>

            <div className={inputBox(errors.guests)}>
              <input
                type="number"
                min="1"
                step="1"
                value={form.guests}
                onChange={(e) => update("guests", e.target.value)}
                placeholder="Number of guests"
                className={inputClass}
              />
              <FieldIcon name="group" />
            </div>

            {errors.guests && (
              <p className="mt-1 text-[11px] text-red-500">
                {errors.guests}
              </p>
            )}
          </div>

          {/* PACKAGES */}
          <div className="md:col-span-2">
            <label className="mb-3 block text-xs font-bold text-[#42332D]">
              Choose a Package
            </label>

            {servicesLoading ? (
              <div className="rounded-xl bg-[#FFFDF8] p-6 text-center text-xs text-[#89796D] ring-1 ring-[#E5D8C8]">
                Loading available services...
              </div>
            ) : servicesError ? (
              <div className="rounded-xl bg-red-50 p-4 text-xs text-red-700 ring-1 ring-red-200">
                {servicesError}
              </div>
            ) : services.length === 0 ? (
              <div className="rounded-xl bg-[#FFFDF8] p-6 text-center text-xs text-[#89796D] ring-1 ring-[#E5D8C8]">
                No services are currently available for reservation.
              </div>
            ) : (
              <div
                role="radiogroup"
                aria-label="Choose a package"
                className="grid grid-cols-1 gap-4 md:grid-cols-2"
              >
                {services.map((service) => {
                  const selected = packageId === service.serviceId;
                  const details = PACKAGE_DETAILS[service.serviceId];

                  return (
                    <button
                      key={service.serviceId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPackageId(service.serviceId)}
                      className={`flex flex-col rounded-2xl bg-[#FFFDF8] p-5 text-left shadow-sm ring-1 transition ${
                        selected
                          ? "ring-2 ring-[#C6A15B] shadow-lg"
                          : "ring-[#E5D8C8] hover:ring-[#C6A15B]"
                      }`}
                    >
                      <span className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#4A211F]">
                        {service.serviceName}
                      </span>

                      {details?.pax && (
                        <span className="mt-1 text-[11px] italic text-[#89796D]">
                          Up to {details.pax} pax
                        </span>
                      )}

                      <ul className="mt-4 flex-1 space-y-2">
                        {(details?.inclusions || [
                          `Category: ${service.category || "General Service"}`,
                          "Contact our staff for more information about this service.",
                        ]).map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 text-[11px] leading-snug text-[#6B5B50]"
                          >
                            <Icon
                              name="check"
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6B382B]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <span className="mt-5 flex items-center justify-between border-t border-[#E5D8C8] pt-4">
                        <span className="text-xl font-extrabold text-[#4A211F]">
                          {peso(service.price)}
                        </span>

                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                            selected
                              ? "border-[#4A211F]"
                              : "border-[#D6C9B9]"
                          }`}
                        >
                          {selected && (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#4A211F]" />
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {errors.package && (
              <p className="mt-2 text-[11px] text-red-500">
                {errors.package}
              </p>
            )}

            {overCapacity && (
              <p className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-[11px] text-orange-600">
                {chosenPackage.serviceName} fits up to {chosenPackageDetails.pax} guests.
                You entered {form.guests}. Please check your guest count or
                talk to our staff.
              </p>
            )}
          </div>

          {/* DESCRIPTION */}
          <div className="md:col-span-2">
            <label className="mb-2 block text-xs font-bold text-[#42332D]">
              Description
            </label>

            <div className="relative rounded-lg bg-[#EDE3D5] p-4 shadow-sm ring-1 ring-[#E5D8C8] focus-within:ring-2 focus-within:ring-[#C6A15B]">
              <textarea
                rows={5}
                maxLength={1000}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Type here ..."
                className="w-full resize-none bg-transparent text-xs text-[#42332D] outline-none placeholder:text-[#89796D]"
              />

              <span className="absolute bottom-2 right-3 text-[10px] text-[#89796D]">
                {form.description.length}/1000
              </span>
            </div>
          </div>

          {/* SUBMIT */}
          <div className="flex flex-col items-center gap-3 md:col-span-2">
            <button
              type="submit"
              disabled={isSubmitting || servicesLoading || services.length === 0}
              className="flex items-center gap-2 rounded-full bg-[#4A211F] px-8 py-3 text-[11px] font-bold uppercase tracking-wide text-[#FFFDF8] shadow-lg transition hover:bg-[#6B382B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Icon name="clock" className="h-3.5 w-3.5" />
                  Saving Reservation...
                </>
              ) : (
                <>
                  Book a Reservation
                  <Icon name="next" className="h-3.5 w-3.5" />
                </>
              )}
            </button>

            <p className="text-center text-[10px] text-[#89796D]">
              Your reservation will be saved to our database with Pending status.
            </p>
          </div>
        </form>
      </section>

      {/* CONTACT US */}
      <section className="bg-[#EDE3D5] px-5 py-14">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-2xl font-extrabold uppercase tracking-wide text-[#4A211F] md:text-3xl">
            Contact Us
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-xs text-[#89796D]">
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
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#4A211F] text-[#E7C98A]">
                  <Icon name={item.icon} className="h-8 w-8" />
                </span>

                <h3 className="mt-4 text-sm font-extrabold text-[#4A211F]">
                  {item.title}
                </h3>

                {item.lines.map((line) => (
                  <p key={line} className="mt-2 text-xs text-[#89796D]">
                    {line}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#2B1B19] px-5 pb-24 pt-12 text-[#EDE3D5] md:pb-10">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <p className="text-lg font-extrabold text-[#FFFDF8]">
              Eventique Hall
            </p>

            <p className="mt-3 text-[11px] leading-relaxed text-[#B8A99B]">
              Eventique Hall Events Place offers space and services for
              celebrations, meetings, and gatherings. Reserve your event online
              and let us take care of the rest.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#FFFDF8]">
              Quick Links
            </h4>

            <ul className="mt-3 space-y-2 text-[11px]">
              {QUICK_LINKS.map((link) => (
                <li key={link}>{link}</li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#FFFDF8]">
              Opening Hours
            </h4>

            <ul className="mt-3 space-y-3 text-[11px]">
              <li>
                Monday - Saturday
                <span className="block font-bold text-[#E7C98A]">
                  08:00 am - 11:00 pm
                </span>
              </li>

              <li>
                Sunday
                <span className="block font-bold text-[#E7C98A]">
                  By appointment
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-extrabold uppercase tracking-wide text-[#FFFDF8]">
              Newsletter
            </h4>

            <div className="mt-3 flex overflow-hidden rounded-md bg-[#FFFDF8] ring-1 ring-[#6B382B]">
              <input
                type="email"
                value={newsletter}
                onChange={(e) => setNewsletter(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3 py-2 text-[11px] text-[#42332D] outline-none placeholder:text-[#89796D]"
              />

              <button
                type="button"
                aria-label="Subscribe"
                className="flex w-10 shrink-0 items-center justify-center bg-[#4A211F] text-[#FFFDF8] transition hover:bg-[#6B382B]"
              >
                <Icon name="send" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl border-t border-dashed border-[#6B382B] pt-5 text-[11px] text-[#B8A99B]">
          © 2026 Eventique Hall Events Place. All rights reserved.
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.10)] md:hidden">
        {NAV.map((item) => {
          const active = item.href === "/reservations";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 text-[10px] font-medium text-[#4A211F] ${
                active ? "[&>svg]:fill-[#E7C98A]" : ""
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
