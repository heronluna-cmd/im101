
import Link from "next/link";

const sections = [
  { id: "terms", label: "Terms of Service" },
  { id: "privacy", label: "Privacy Policy" },
];

function SectionHeading({ number, children }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EDE3D5] text-sm font-bold text-[#6B382B]">
        {number}
      </span>
      <h3 className="text-lg font-bold text-[#4A211F] sm:text-xl">
        {children}
      </h3>
    </div>
  );
}

function LegalSection({ id, title, number, children }) {
  return (
    <section
      id={id}
      className="scroll-mt-28 border-b border-[#E5D8C8] py-9 last:border-b-0"
    >
      <SectionHeading number={number}>{title}</SectionHeading>
      <div className="space-y-4 text-sm leading-7 text-[#6B5B50]">
        {children}
      </div>
    </section>
  );
}

export default function LegalPage() {
  return (
    <main className="min-h-screen bg-[#F4EBDD] text-[#42332D]">

      {/* HEADER */}
      <header className="bg-[#4A211F] text-[#FFFDF8]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link href="/homepage" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C6A15B]/50 bg-[#FFFDF8] text-[#4A211F]">
              <svg
                viewBox="0 0 48 48"
                className="h-8 w-8"
                fill="none"
                aria-hidden="true"
              >
                <rect x="4" y="9" width="36" height="31" rx="5" fill="#4A211F" />
                <rect x="4" y="9" width="36" height="9" rx="5" fill="#6B382B" />
                <rect x="12" y="4" width="4" height="10" rx="2" fill="#C6A15B" />
                <rect x="28" y="4" width="4" height="10" rx="2" fill="#C6A15B" />
                <path
                  d="M22 22l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z"
                  fill="none"
                  stroke="#FFFDF8"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <span className="text-lg font-extrabold tracking-wide">
              Eventique
            </span>
          </Link>

          <Link
            href="/register"
            className="rounded-lg border border-[#C6A15B] px-4 py-2 text-sm font-semibold text-[#F0DEC0] transition hover:bg-[#C6A15B] hover:text-[#4A211F]"
          >
            Back to Register
          </Link>
        </div>
      </header>

      {/* PAGE INTRODUCTION */}
      <section className="border-b border-[#E5D8C8] bg-[#FFFDF8] px-6 py-12 text-center sm:py-16">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#A17B43]">
          Eventique Information
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-[#4A211F] sm:text-4xl">
          Legal Information
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#89796D]">
          Please read our Terms of Service and Privacy Policy to understand
          the guidelines for using Eventique and how information may be
          handled when you use the system.
        </p>

        <p className="mt-3 text-xs text-[#A89A8D]">
          Last updated: December 2026
        </p>
      </section>

      {/* MAIN CONTENT */}
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 lg:grid-cols-[250px_1fr] lg:py-14">

        {/* TABLE OF CONTENTS */}
        <aside className="h-fit rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-sm lg:sticky lg:top-8">
          <h2 className="mb-4 text-sm font-extrabold uppercase tracking-wider text-[#4A211F]">
            On this page
          </h2>

          <nav className="space-y-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="block rounded-lg px-3 py-3 text-sm font-semibold text-[#6B5B50] transition hover:bg-[#EDE3D5] hover:text-[#4A211F]"
              >
                {section.label}
              </a>
            ))}
          </nav>

          <div className="mt-5 border-t border-[#E5D8C8] pt-4">
            <p className="text-xs leading-6 text-[#89796D]">
              These two documents explain the conditions and information
              practices associated with using Eventique.
            </p>
          </div>
        </aside>

        {/* LEGAL DOCUMENT */}
        <article className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-6 py-3 shadow-sm sm:px-9">

          {/* TERMS OF SERVICE */}
          <LegalSection
            id="terms"
            number="01"
            title="Terms of Service"
          >
            <p>
              Welcome to Eventique, an event management and reservation
              system. By creating an account or using the system, you agree
              to follow these Terms of Service. Please read them carefully
              before using the platform.
            </p>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.1 Account Registration
              </h4>
              <p>
                Users may be required to provide accurate information when
                creating an account, including their full name, email
                address, and phone number. You are responsible for keeping
                your login credentials confidential and for activities
                performed through your account.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.2 Proper Use of the System
              </h4>
              <p>
                Eventique is intended to help users manage events,
                reservations, bookings, and related information. You agree
                to provide truthful information and use the system only for
                lawful and appropriate purposes.
              </p>
              <p className="mt-2">
                You must not attempt to disrupt the system, access another
                user's account without permission, or submit misleading,
                harmful, or unauthorized information.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.3 Reservations and Bookings
              </h4>
              <p>
                Users are responsible for reviewing the details they submit
                when making a reservation or booking, including event dates,
                times, guest counts, and service selections.
              </p>
              <p className="mt-2">
                A submitted reservation should not be considered confirmed
                unless the system or an authorized representative explicitly
                indicates that it has been confirmed.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.4 Accuracy of Information
              </h4>
              <p>
                Users should ensure that the information they provide is
                complete and up to date. Eventique is not responsible for
                problems caused by incorrect or incomplete information
                submitted by users.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.5 System Availability
              </h4>
              <p>
                We aim to keep Eventique accessible and functional.
                However, uninterrupted availability is not guaranteed.
                Maintenance, technical issues, or other circumstances may
                temporarily affect access to the system.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.6 Changes to These Terms
              </h4>
              <p>
                These Terms of Service may be updated when the system,
                its features, or its requirements change. Users should
                review this page periodically for updates.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                1.7 Acceptance of Terms
              </h4>
              <p>
                By registering for or continuing to use Eventique, you
                acknowledge that you have read and understood these Terms
                of Service.
              </p>
            </div>
          </LegalSection>

          {/* PRIVACY POLICY */}
          <LegalSection
            id="privacy"
            number="02"
            title="Privacy Policy"
          >
            <p>
              Eventique values the privacy of its users. This Privacy Policy
              explains what information may be collected through the system,
              why it is used, and how users should protect their information.
            </p>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.1 Information We Collect
              </h4>
              <p>
                When you use Eventique, you may be asked to provide
                information such as:
              </p>
              <ul className="ml-5 list-disc space-y-2">
                <li>Full name</li>
                <li>Email address</li>
                <li>Phone number</li>
                <li>Account login information</li>
                <li>Event and reservation details</li>
                <li>Booking dates, times, guest counts, and service selections</li>
              </ul>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.2 How Information Is Used
              </h4>
              <p>
                Information provided through Eventique may be used to:
              </p>
              <ul className="ml-5 list-disc space-y-2">
                <li>Create and manage user accounts.</li>
                <li>Process and organize event reservations.</li>
                <li>Display booking and calendar information.</li>
                <li>Help users access and manage their activities.</li>
                <li>Maintain and improve the system's functionality.</li>
              </ul>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.3 Storage of Information
              </h4>
              <p>
                Eventique uses application storage mechanisms to manage
                account, booking, and event information. Certain features
                in the current application use browser-based storage.
                The exact storage and retention of information depend on
                the application's implementation and deployment.
              </p>
              <p className="mt-2">
                Users should avoid entering sensitive information that is
                not required for event management or reservations.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.4 Information Sharing
              </h4>
              <p>
                Personal information should only be accessed or shared
                when necessary to operate the system, provide its services,
                or meet applicable legal requirements. Any actual sharing
                arrangements should be disclosed by the organization
                operating Eventique.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.5 Data Security
              </h4>
              <p>
                Reasonable measures should be used to protect information
                handled by Eventique. However, no software system or method
                of electronic storage can guarantee absolute security.
                Users should keep their passwords private and use
                appropriate security practices.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.6 User Responsibility
              </h4>
              <p>
                Users are responsible for providing accurate information
                and protecting their account credentials. If you believe
                your account has been accessed without permission, contact
                the person or organization responsible for operating
                Eventique.
              </p>
            </div>

            <div>
              <h4 className="mb-2 font-bold text-[#4A211F]">
                2.7 Updates to This Policy
              </h4>
              <p>
                This Privacy Policy may be revised as Eventique develops
                or changes how it handles information. Updates will be
                reflected on this page.
              </p>
            </div>
          </LegalSection>

          {/* CLOSING NOTE */}
          <div className="mb-8 rounded-xl border border-[#E5D8C8] bg-[#F4EBDD] p-5">
            <h3 className="font-bold text-[#4A211F]">
              Questions About Our Legal Information?
            </h3>

            <p className="mt-2 text-sm leading-6 text-[#89796D]">
              If you have questions about these terms or the handling of
              your information, please contact the organization or
              administrator responsible for Eventique.
            </p>

            <Link
              href="/login"
              className="mt-4 inline-block text-sm font-bold text-[#6B382B] hover:text-[#A17B43] hover:underline"
            >
              Return to Login
            </Link>
          </div>
        </article>
      </div>

      {/* FOOTER */}
      <footer className="border-t border-[#E5D8C8] bg-[#FFFDF8] px-6 py-6 text-center">
        <p className="text-xs text-[#89796D]">
          © {new Date().getFullYear()} Eventique. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
