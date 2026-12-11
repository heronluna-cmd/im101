
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/ui/icon";

const NAV = [
  { href: "/dashboard", label: "Home", icon: "home" },
  { href: "/events", label: "Events", icon: "createEvent" },
  { href: "/reservations", label: "Reservations", icon: "users" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/bookings", label: "Bookings", icon: "ticket" },
  { href: "/messages", label: "Messages", icon: "message" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

const FILTERS = ["All", "Completed", "Pending", "Failed"];

const EMPTY_FORM = {
  reservationId: "",
  amount: "",
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMethod: "Cash",
  transactionStatus: "Completed",
};

const STATUS_STYLES = {
  Completed: "bg-[#E2EBDD] text-[#496B45]",
  Pending: "bg-[#F5E8C9] text-[#96702E]",
  Failed: "bg-[#F5DEDA] text-[#A64D45]",
};

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(amount || 0));
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value + "T00:00:00");

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [formOpen, setFormOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deletingPaymentId, setDeletingPaymentId] = useState(null);

  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");

  /* ---------- LOAD PAYMENTS ---------- */

  async function loadPayments(showLoading = true) {
    if (showLoading) setLoading(true);

    setLoadError("");

    try {
      const response = await fetch("/api/payments", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load payments.");
      }

      setPayments(data.payments || []);
    } catch (error) {
      console.error("Loading payments failed:", error);
      setLoadError(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  /* ---------- FILTER PAYMENTS ---------- */

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const text = [
        payment.paymentId,
        payment.reservationId,
        payment.customerName,
        payment.paymentMethod,
      ]
        .join(" ")
        .toLowerCase();

      return (
        text.includes(search.toLowerCase()) &&
        (filter === "All" || payment.transactionStatus === filter)
      );
    });
  }, [payments, search, filter]);

  /* ---------- SUMMARY TOTALS ---------- */

  const totalReceived = payments
    .filter((p) => p.transactionStatus === "Completed")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingAmount = payments
    .filter((p) => p.transactionStatus === "Pending")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  /* ---------- NOTIFICATIONS ---------- */

  function showNotice(message, type = "success") {
    setNotice(message);
    setNoticeType(type);

    setTimeout(() => {
      setNotice("");
    }, 3000);
  }

  /* ---------- FORM HANDLING ---------- */

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openAddForm() {
    setEditingPayment(null);
    setForm({
      ...EMPTY_FORM,
      paymentDate: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  }

  function openEditForm(payment) {
    setEditingPayment(payment);

    setForm({
      reservationId: String(payment.reservationId),
      amount: String(payment.amount),
      paymentDate: payment.paymentDate,
      paymentMethod:
        payment.paymentMethod === "—" ? "Cash" : payment.paymentMethod,
      transactionStatus: payment.transactionStatus,
    });

    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;

    setFormOpen(false);
    setEditingPayment(null);
    setForm(EMPTY_FORM);
  }

  /* ---------- ADD OR UPDATE PAYMENT ---------- */

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      const isEditing = Boolean(editingPayment);

      const response = await fetch("/api/payments", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isEditing
            ? {
                paymentId: editingPayment.paymentId,
                amount: form.amount,
                paymentDate: form.paymentDate,
                paymentMethod: form.paymentMethod,
                transactionStatus: form.transactionStatus,
              }
            : form
        ),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            (isEditing
              ? "Unable to update payment."
              : "Unable to save payment.")
        );
      }

      await loadPayments(false);

      setFormOpen(false);
      setEditingPayment(null);
      setForm(EMPTY_FORM);

      showNotice(
        isEditing
          ? "Payment updated successfully."
          : "Payment recorded successfully."
      );
    } catch (error) {
      console.error("Saving payment failed:", error);
      showNotice(error.message || "Unable to save payment.", "error");
    } finally {
      setSaving(false);
    }
  }

  /* ---------- DELETE PAYMENT ---------- */

  async function handleDelete(payment) {
    if (deletingPaymentId) return;

    const confirmed = window.confirm(
      `Are you sure you want to permanently delete payment ${payment.paymentId}?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingPaymentId(payment.paymentId);

    try {
      const response = await fetch("/api/payments", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentId: payment.paymentId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete payment.");
      }

      await loadPayments(false);

      showNotice("Payment deleted successfully.");
    } catch (error) {
      console.error("Deleting payment failed:", error);
      showNotice(error.message || "Unable to delete payment.", "error");
    } finally {
      setDeletingPaymentId(null);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2.5 text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15";

  return (
    <main className="min-h-screen bg-[#F4EBDD]">

      {/* NOTIFICATION */}

      {notice && (
        <div className="fixed right-4 top-4 z-[60] flex items-center gap-2 rounded-lg border border-[#C6A15B]/30 bg-[#4A211F] px-4 py-2 text-xs font-semibold text-[#FFFDF8] shadow-lg">
          <Icon
            name={noticeType === "success" ? "check" : "alert-circle"}
            className={`h-4 w-4 ${
              noticeType === "success" ? "text-[#C6A15B]" : "text-[#F5DEDA]"
            }`}
          />
          {notice}
        </div>
      )}

      {/* DESKTOP NAVIGATION */}

      <nav className="sticky top-0 z-40 hidden border-b border-[#E5D8C8] bg-[#FFFDF8] md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-8">
          <Link
            href="/dashboard"
            className="text-lg font-extrabold text-[#4A211F]"
          >
            Eventique Hall
          </Link>

          <div className="flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-[#89796D] transition hover:bg-[#F4EBDD] hover:text-[#4A211F]"
              >
                <Icon name={item.icon} className="h-4 w-4" />
                {item.label}
              </Link>
            ))}

            <span className="flex items-center gap-2 rounded-lg bg-[#EDE3D5] px-4 py-2 text-sm font-semibold text-[#4A211F]">
              <Icon name="wallet" className="h-4 w-4" />
              Payments
            </span>
          </div>
        </div>
      </nav>

      {/* MOBILE HEADER */}

      <header className="flex items-center justify-between border-b border-[#E5D8C8] bg-[#FFFDF8] px-5 pb-4 pt-6 md:hidden">
        <Link
          href="/dashboard"
          aria-label="Dashboard"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EDE3D5] text-[#4A211F]"
        >
          <Icon name="home" className="h-5 w-5" />
        </Link>

        <h1 className="text-lg font-bold text-[#4A211F]">
          Payments
        </h1>

        <button
          type="button"
          onClick={openAddForm}
          aria-label="Add payment"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4A211F] text-white"
        >
          <Icon name="plus" className="h-5 w-5" />
        </button>
      </header>

      {/* PAGE CONTENT */}

      <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">

        <div className="mb-6 hidden md:block">
          <h1 className="text-3xl font-extrabold text-[#4A211F]">
            Payment Management
          </h1>

          <p className="mt-1 text-sm text-[#89796D]">
            Track transactions and manage customer payments.
          </p>
        </div>

        {/* ACTION ROW */}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-[#4A211F]">
              Payment Overview
            </p>

            <p className="mt-1 text-xs text-[#89796D]">
              A summary of your recorded transactions.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="hidden items-center gap-2 rounded-xl bg-[#4A211F] px-5 py-3 text-xs font-semibold text-[#FFFDF8] shadow-md transition hover:bg-[#6B382B] md:flex"
          >
            <Icon name="plus" className="h-4 w-4" />
            Add Payment
          </button>
        </div>

        {/* SUMMARY CARDS */}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          <article className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-[0_4px_16px_rgba(74,33,31,0.06)]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#89796D]">
                Total Received
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E2EBDD] text-[#496B45]">
                <Icon name="wallet" className="h-5 w-5" />
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold text-[#4A211F]">
              {formatCurrency(totalReceived)}
            </h2>

            <p className="mt-1 text-xs text-[#89796D]">
              Completed transactions
            </p>
          </article>

          <article className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-[0_4px_16px_rgba(74,33,31,0.06)]">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#89796D]">
                Pending Payments
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5E8C9] text-[#96702E]">
                <Icon name="clock" className="h-5 w-5" />
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold text-[#4A211F]">
              {formatCurrency(pendingAmount)}
            </h2>

            <p className="mt-1 text-xs text-[#89796D]">
              Awaiting completion
            </p>
          </article>

          <article className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-[0_4px_16px_rgba(74,33,31,0.06)] sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#89796D]">
                Total Transactions
              </p>

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EDE3D5] text-[#6B382B]">
                <Icon name="receipt" className="h-5 w-5" />
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold text-[#4A211F]">
              {payments.length}
            </h2>

            <p className="mt-1 text-xs text-[#89796D]">
              Recorded payment entries
            </p>
          </article>
        </div>

        {/* PAYMENT RECORDS */}

        <section className="mt-6 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] shadow-[0_4px_16px_rgba(74,33,31,0.06)]">

          <div className="border-b border-[#E5D8C8] p-4 md:p-5">
            <h2 className="text-base font-extrabold text-[#4A211F]">
              Payment Records
            </h2>

            <p className="mt-1 text-xs text-[#89796D]">
              View and monitor all customer transactions.
            </p>

            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3">
                <Icon name="search" className="h-5 w-5 text-[#89796D]" />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search payments..."
                  className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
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
            </div>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="flex min-h-[280px] flex-col items-center justify-center text-center text-sm text-[#89796D]">
              <Icon name="loader-circle" className="mb-3 h-6 w-6 animate-spin" />
              Loading payments from database...
            </div>
          )}

          {/* ERROR */}

          {!loading && loadError && (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
              <p className="text-sm font-semibold text-[#A64D45]">
                Unable to load payments.
              </p>

              <p className="mt-2 text-xs text-[#89796D]">
                {loadError}
              </p>

              <button
                type="button"
                onClick={() => loadPayments()}
                className="mt-4 rounded-lg bg-[#4A211F] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY STATE */}

          {!loading && !loadError && filteredPayments.length === 0 && (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-5 py-12 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#E5D8C8] bg-[#EDE3D5] text-[#6B382B]">
                <Icon name="receipt-text" className="h-7 w-7" />
              </span>

              <h3 className="mt-4 text-sm font-bold text-[#4A211F]">
                No payment records found
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-[#89796D]">
                Payment transactions will appear here once they are recorded.
              </p>

              {(search || filter !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                  className="mt-4 text-xs font-semibold text-[#6B382B] underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* PAYMENT TABLE */}

          {!loading && !loadError && filteredPayments.length > 0 && (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-[#F4EBDD]">
                  <tr className="text-[11px] font-bold uppercase tracking-wide text-[#89796D]">
                    <th className="px-5 py-4">Payment ID</th>
                    <th className="px-5 py-4">Reservation</th>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Method</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E5D8C8]">
                  {filteredPayments.map((payment) => (
                    <tr
                      key={payment.paymentId}
                      className="transition hover:bg-[#F4EBDD]/60"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-[#4A211F]">
                        {payment.paymentId}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#89796D]">
                        #{payment.reservationId}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#42332D]">
                        {payment.customerName}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#89796D]">
                        {formatDate(payment.paymentDate)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#89796D]">
                        {payment.paymentMethod}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs font-bold text-[#4A211F]">
                        {formatCurrency(payment.amount)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                            STATUS_STYLES[payment.transactionStatus] ||
                            "bg-[#EDE3D5] text-[#6B382B]"
                          }`}
                        >
                          {payment.transactionStatus}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(payment)}
                            disabled={Boolean(deletingPaymentId)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 text-xs font-semibold text-[#6B382B] transition hover:border-[#C6A15B] hover:bg-[#EDE3D5] disabled:opacity-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(payment)}
                            disabled={Boolean(deletingPaymentId)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8C9C3] bg-[#FFFDF8] px-3 py-2 text-xs font-semibold text-[#A64D45] transition hover:bg-[#F5DEDA] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingPaymentId === payment.paymentId
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* FOOTER */}

          <div className="flex flex-col gap-1 border-t border-[#E5D8C8] px-5 py-4 text-[11px] text-[#89796D] sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {filteredPayments.length} of {payments.length} transactions
            </span>

            <span>Eventique Hall</span>
          </div>
        </section>
      </div>

      {/* ADD / EDIT PAYMENT MODAL */}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241512]/50 p-3">
          <form
            onSubmit={handleSubmit}
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#4A211F]">
                  {editingPayment ? "Edit Payment" : "Add Payment"}
                </h2>

                <p className="mt-1 text-xs text-[#89796D]">
                  {editingPayment
                    ? `Update transaction ${editingPayment.paymentId}.`
                    : "Enter the transaction details below."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="text-[#89796D] transition hover:text-[#4A211F]"
              >
                <Icon name="x" className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Reservation ID
                </label>

                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  disabled={Boolean(editingPayment)}
                  value={form.reservationId}
                  onChange={(e) => updateField("reservationId", e.target.value)}
                  placeholder="Enter reservation ID"
                  className={`${inputClass} disabled:cursor-not-allowed disabled:bg-[#F4EBDD]`}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Payment Amount (₱)
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={(e) => updateField("amount", e.target.value)}
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Payment Date
                </label>

                <input
                  type="date"
                  required
                  value={form.paymentDate}
                  onChange={(e) => updateField("paymentDate", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#42332D]">
                    Payment Method
                  </label>

                  <select
                    value={form.paymentMethod}
                    onChange={(e) => updateField("paymentMethod", e.target.value)}
                    className={inputClass}
                  >
                    <option>Cash</option>
                    <option>GCash</option>
                    <option>Bank Transfer</option>
                    <option>Credit Card</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#42332D]">
                    Transaction Status
                  </label>

                  <select
                    value={form.transactionStatus}
                    onChange={(e) => updateField("transactionStatus", e.target.value)}
                    className={inputClass}
                  >
                    <option>Completed</option>
                    <option>Pending</option>
                    <option>Failed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 flex gap-2 border-t border-[#E5D8C8] pt-4">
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
                {saving
                  ? "Saving..."
                  : editingPayment
                    ? "Save Changes"
                    : "Save Payment"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">
        {NAV.slice(0, 5).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-[#89796D]"
          >
            <Icon name={item.icon} className="h-6 w-6" />
            {item.label}
          </Link>
        ))}

        <div className="flex flex-col items-center gap-0.5 text-[10px] font-bold text-[#4A211F]">
          <Icon name="wallet" className="h-6 w-6" />
          Payments
        </div>
      </nav>
    </main>
  );
}
