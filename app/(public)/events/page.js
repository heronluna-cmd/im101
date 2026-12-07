"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import Image from "next/image";

const PACKAGE = {
  name: "All-In Celebration Package",
  tagline:
    "Make your special occasion truly memorable with our All-In Celebration Package. Everything you need for a comfortable, stylish, and hassle-free event!",
  price: "",
  tags: [
    "MilestoneMoments",
    "BirthdayCelebration",
    "SpecialOccasions",
    "EventSpace",
    "VenueVibes",
  ],
};

const IMAGES = [
  { src: "/1.webp", alt: "Venue setup 1" },
  { src: "/2.webp", alt: "Venue setup 2" },
  { src: "/3.webp", alt: "Venue setup 3" },
  { src: "/4.webp", alt: "Venue setup 4" },
  { src: "/5.webp", alt: "Venue setup 5" },
];

const PROMO = {
  image: { src: "/6.jpg", alt: "Budget-friendly venue setup" },
  title: "✨ Budget-Friendly Venue for Your Intimate Events ✨",
  intro:
    "Looking for an affordable venue rental in the downtown area? We’ve got the perfect space for your special occasions!",
  items: [
    "4-hour use of our air-conditioned function venue",
    "Sound system and lights included",
    "Aesthetic tables and chairs",
    "Free use of TV",
  ],
  outro:
    "Perfect for birthdays, bridal showers, baby showers, meetings, family gatherings, and other intimate celebrations.",
  cta: "Send us a direct message to inquire or book your preferred date.",
};

// EVENT HIGHLIGHT POST (mga picture: public/7.jpg hanggang public/11.jpg)
const POST = {
  title: "Afternoon Event @ Eventique Hall",
  caption:
    "A beautiful afternoon, a memorable celebration, and moments worth cherishing. 🥂✨",
  name: "Thanksgiving of Mercado - Zozobrado Family",
  images: [
    { src: "/7.jpg", alt: "Thanksgiving celebration 1" },
    { src: "/8.jpg", alt: "Thanksgiving celebration 2" },
    { src: "/9.jpg", alt: "Thanksgiving celebration 3" },
    { src: "/10.jpg", alt: "Thanksgiving celebration 4" },
    { src: "/11.jpg", alt: "Thanksgiving celebration 5" },
  ],
};

// INTIMATE SETTING POST (mga picture: public/12.jpg hanggang public/16.jpg)
const POST2 = {
  title: "✨ Celebrate Every Moment in an Intimate Setting! ✨",
  intro:
    "Looking for the perfect venue for your special occasion? Our function hall is the ideal place for meaningful celebrations with your closest family and friends! 🥂💖",
  body:
    "Whether it's a birthday, anniversary, intimate wedding, baptism, reunion, or any special gathering, we have the perfect space to make your moments memorable.",
  highlights: [
    "Cozy atmosphere",
    "Perfect for intimate gatherings",
    "Ideal for all types of occasions",
  ],
  images: [
    { src: "/12.jpg", alt: "Intimate celebration 1" },
    { src: "/13.jpg", alt: "Intimate celebration 2" },
    { src: "/14.jpg", alt: "Intimate celebration 3" },
    { src: "/15.jpg", alt: "Intimate celebration 4" },
    { src: "/16.jpg", alt: "Intimate celebration 5" },
  ],
};

// WEDDING POST (mga picture: public/18.jpg hanggang public/22.jpg)
const POST3 = {
  title: "RAYMART 💍 LANI",
  caption:
    "Congratulations to the newlyweds! 💍🤍 May your journey together be filled with endless love, happiness, and beautiful memories.",
  images: [
    { src: "/18.jpg", alt: "Wedding celebration 1" },
    { src: "/19.jpg", alt: "Wedding celebration 2" },
    { src: "/20.jpg", alt: "Wedding celebration 3" },
    { src: "/21.jpg", alt: "Wedding celebration 4" },
    { src: "/22.jpg", alt: "Wedding celebration 5" },
  ],
};

const INCLUDED = [
  {
    title: "4-Hour Venue Use",
    text: "Enjoy your celebration in a comfortable, fully air-conditioned function venue.",
  },
  {
    title: "Buffet Dining Experience",
    text: "Indulge in a delicious buffet featuring 4 viands, appetizer or fresh fruits, dessert, rice, and drinks, with attentive servers to assist your guests.",
  },
  {
    title: "Premium Sound & Lighting",
    text: "Set the perfect mood with our high-quality sound system and lighting setup.",
  },
  {
    title: "Elegant Table & Chair Setup",
    text: "Enjoy a stylish arrangement with VIP seating for 20 guests.",
  },
  {
    title: "Presentation & Entertainment Equipment",
    text: "A projector with screen, TV monitor, and laptop are available for your use.",
  },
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

function Photo({ image, className }) {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-purple-200 via-purple-100 to-pink-100 ${className}`}
    >
      {image.src ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-purple-400">
          <Icon name="calendar" className="h-8 w-8" />
        </div>
      )}
    </div>
  );
}

export default function EventsPage() {
  const pathname = usePathname();
  const isActive = (href) => pathname === href || pathname.startsWith(href + "/");

  return (
    <main className="min-h-screen bg-gray-50">
      {/* DESKTOP TOP NAVBAR */}
      <nav className="sticky top-0 z-40 hidden border-b border-gray-200 bg-white md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link href="/dashboard" className="text-lg font-extrabold text-indigo-700">
            Eventique Hall
          </Link>

          <div className="flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isActive(item.href)
                    ? "bg-purple-100 text-purple-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon name={item.icon} className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* MOBILE HEADER */}
      <header className="flex items-center justify-between bg-white px-5 py-4 md:hidden">
        <Link
          href="/dashboard"
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 text-purple-600"
        >
          <Icon name="back" className="h-5 w-5" />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">Package</h1>
        <span className="h-10 w-10" />
      </header>

      {/* PAGE CONTENT */}
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8">
          {/* LEFT COLUMN: PHOTO GALLERY + BUDGET-FRIENDLY PROMO */}
          <div className="space-y-6 self-start">
            {/* PHOTO GALLERY */}
            <section className="overflow-hidden rounded-2xl bg-white p-2 shadow-md">
              <div className="grid grid-cols-2 gap-1.5">
                <Photo image={IMAGES[0]} className="aspect-square rounded-xl" />
                <Photo image={IMAGES[1]} className="aspect-square rounded-xl" />
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                <Photo image={IMAGES[2]} className="aspect-square rounded-xl" />
                <Photo image={IMAGES[3]} className="aspect-square rounded-xl" />
                <Photo image={IMAGES[4]} className="aspect-square rounded-xl" />
              </div>
            </section>

            {/* BUDGET-FRIENDLY PROMO (6.jpg + text) */}
            <section className="overflow-hidden rounded-2xl bg-white p-2 shadow-md">
              <Photo image={PROMO.image} className="aspect-[4/3] rounded-xl" />

              <div className="p-3 md:p-4">
                <span className="rounded-md bg-purple-100 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                  Promo
                </span>

                <h2 className="mt-3 text-lg font-extrabold text-gray-900 md:text-xl">
                  {PROMO.title}
                </h2>

                <p className="mt-2 text-sm text-gray-500">{PROMO.intro}</p>

                <ul className="mt-4 space-y-2">
                  {PROMO.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm font-medium text-gray-900"
                    >
                      <span aria-hidden="true">✅</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <p className="mt-4 text-sm text-gray-500">{PROMO.outro}</p>

                <p className="mt-3 flex items-start gap-2 text-sm font-semibold text-indigo-700">
                  <span aria-hidden="true">📩</span>
                  <span>{PROMO.cta}</span>
                </p>

                <Link
                  href="/reservations"
                  className="mt-5 flex w-full items-center justify-center rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-800"
                >
                  Reserve This Package
                </Link>
              </div>
            </section>

            {/* WEDDING POST (kapareho ng size sa ibang cards) */}
            <section className="overflow-hidden rounded-2xl bg-white p-2 shadow-md">
              <div className="grid grid-cols-2 gap-1.5">
                <Photo image={POST3.images[0]} className="aspect-square rounded-xl" />
                <Photo image={POST3.images[1]} className="aspect-square rounded-xl" />
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                <Photo image={POST3.images[2]} className="aspect-square rounded-xl" />
                <Photo image={POST3.images[3]} className="aspect-square rounded-xl" />
                <Photo image={POST3.images[4]} className="aspect-square rounded-xl" />
              </div>

              <div className="p-3 md:p-4">
                <span className="rounded-md bg-purple-100 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                  Event Highlight
                </span>

                <h2 className="mt-3 text-lg font-extrabold text-gray-900 md:text-xl">
                  {POST3.title}
                </h2>

                <p className="mt-2 text-sm text-gray-500">{POST3.caption}</p>

                <Link
                  href="/reservations"
                  className="mt-5 flex w-full items-center justify-center rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-800"
                >
                  Reserve This Package
                </Link>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: PACKAGE DETAILS + EVENT HIGHLIGHT */}
          <div className="space-y-6 self-start">
            <section>
            <div className="rounded-2xl bg-white p-5 shadow-md md:p-6">
              <span className="rounded-md bg-purple-100 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                Package
              </span>

              <h1 className="mt-3 text-2xl font-extrabold text-gray-900 md:text-3xl">
                {PACKAGE.name} 🎉
              </h1>

              <p className="mt-2 text-sm text-gray-500">{PACKAGE.tagline}</p>

              {PACKAGE.price && (
                <p className="mt-3 text-xl font-extrabold text-indigo-700">{PACKAGE.price}</p>
              )}

              <h2 className="mb-3 mt-6 text-base font-bold text-indigo-900">
                {"What's Included?"}
              </h2>

              <ul className="space-y-4">
                {INCLUDED.map((item) => (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
                      <Icon name="check" className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-gray-500 md:text-sm">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-2">
                {PACKAGE.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-purple-50 px-3 py-1 text-[11px] font-medium text-indigo-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <Link
                href="/reservations"
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-800"
              >
                Reserve This Package
              </Link>
            </div>
          </section>

            {/* EVENT HIGHLIGHT POST (kapareho ng size sa ibang cards) */}
            <section className="overflow-hidden rounded-2xl bg-white p-2 shadow-md">
              <div className="grid grid-cols-2 gap-1.5">
                <Photo image={POST.images[0]} className="aspect-square rounded-xl" />
                <Photo image={POST.images[1]} className="aspect-square rounded-xl" />
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                <Photo image={POST.images[2]} className="aspect-square rounded-xl" />
                <Photo image={POST.images[3]} className="aspect-square rounded-xl" />
                <Photo image={POST.images[4]} className="aspect-square rounded-xl" />
              </div>

              <div className="p-3 md:p-4">
                <span className="rounded-md bg-purple-100 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                  Event Highlight
                </span>

                <h2 className="mt-3 text-lg font-extrabold text-gray-900 md:text-xl">
                  {POST.title}
                </h2>

                <p className="mt-2 text-sm text-gray-500">{POST.caption}</p>

                <p className="mt-3 text-sm font-bold text-indigo-900">{POST.name}</p>

                <Link
                  href="/reservations"
                  className="mt-5 flex w-full items-center justify-center rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-800"
                >
                  Reserve This Package
                </Link>
              </div>
            </section>

            {/* INTIMATE SETTING POST (kapareho ng size sa ibang cards) */}
            <section className="overflow-hidden rounded-2xl bg-white p-2 shadow-md">
              <div className="grid grid-cols-2 gap-1.5">
                <Photo image={POST2.images[0]} className="aspect-square rounded-xl" />
                <Photo image={POST2.images[1]} className="aspect-square rounded-xl" />
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                <Photo image={POST2.images[2]} className="aspect-square rounded-xl" />
                <Photo image={POST2.images[3]} className="aspect-square rounded-xl" />
                <Photo image={POST2.images[4]} className="aspect-square rounded-xl" />
              </div>

              <div className="p-3 md:p-4">
                <span className="rounded-md bg-purple-100 px-2.5 py-1 text-[10px] font-semibold text-purple-700">
                  Event Highlight
                </span>

                <h2 className="mt-3 text-lg font-extrabold text-gray-900 md:text-xl">
                  {POST2.title}
                </h2>

                <p className="mt-2 text-sm text-gray-500">{POST2.intro}</p>

                <p className="mt-3 text-sm text-gray-500">{POST2.body}</p>

                <ul className="mt-4 space-y-2">
                  {POST2.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm font-medium text-gray-900"
                    >
                      <span aria-hidden="true">💕</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/reservations"
                  className="mt-5 flex w-full items-center justify-center rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-800"
                >
                  Reserve This Package
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-gray-200 bg-white px-3 py-2 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:hidden">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-medium text-purple-700 ${
              isActive(item.href) ? "[&>svg]:fill-purple-200" : ""
            }`}
          >
            <Icon name={item.icon} className="h-6 w-6" />
            {item.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}