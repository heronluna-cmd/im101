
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

const FILTERS = ["All", "Available", "Unavailable"];

const EMPTY_FORM = {
  serviceName: "",
  category: "Package",
  price: "",
  availabilityStatus: "Available",
};

const inputClass =
  "w-full rounded-lg border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2.5 text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D] focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/15";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(Number(value) || 0);
}

const STATUS_STYLES = {
  Available: "bg-[#E2EBDD] text-[#496B45]",
  Unavailable: "bg-[#F5DEDA] text-[#A64D45]",
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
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

  /* ---------- LOAD SERVICES FROM MYSQL ---------- */

  async function loadServices(showLoading = true) {
    if (showLoading) setLoading(true);

    setLoadError("");

    try {
      const response = await fetch("/api/services", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load services.");
      }

      setServices(data.services || []);
    } catch (error) {
      console.error("Loading services failed:", error);
      setLoadError(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  /* ---------- FILTER SERVICES ---------- */

  const visible = useMemo(() => {
    return services.filter((service) => {
      const matchesFilter =
        filter === "All" ||
        service.availabilityStatus === filter;

      const text = (
        service.serviceId +
        " " +
        service.serviceName +
        " " +
        service.category
      ).toLowerCase();

      return matchesFilter && text.includes(search.toLowerCase());
    });
  }, [services, filter, search]);

  const availableCount = services.filter(
    (service) => service.availabilityStatus === "Available"
  ).length;

  const unavailableCount = services.filter(
    (service) => service.availabilityStatus === "Unavailable"
  ).length;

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

  /* ---------- ADD SERVICE ---------- */

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormOpen(true);
  }

  /* ---------- EDIT SERVICE ---------- */

  function openEdit(service) {
    setEditingId(service.serviceId);

    setForm({
      serviceName: service.serviceName,
      category: service.category || "",
      price: String(service.price),
      availabilityStatus: service.availabilityStatus,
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

  /* ---------- VALIDATE FORM ---------- */

  function validate() {
    const found = {};

    if (!form.serviceName.trim()) {
      found.serviceName = "Service name is required.";
    }

    if (!form.category.trim()) {
      found.category = "Category is required.";
    }

    if (
      form.price.trim() === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      found.price = "Enter a valid price.";
    }

    return found;
  }

  /* ---------- SAVE SERVICE ---------- */

  async function handleSave(event) {
    event.preventDefault();

    const found = validate();
    setErrors(found);

    if (Object.keys(found).length > 0) return;

    const isEditing = editingId !== null;

    setSaving(true);

    try {
      const response = await fetch("/api/services", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId: editingId,
          serviceName: form.serviceName.trim(),
          category: form.category.trim(),
          price: Number(form.price),
          availabilityStatus: form.availabilityStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save service.");
      }

      await loadServices(false);

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setErrors({});

      showNotice(
        isEditing
          ? "Service updated successfully."
          : "New service added successfully."
      );
    } catch (error) {
      console.error("Saving service failed:", error);
      showNotice(error.message || "Unable to save service.");
    } finally {
      setSaving(false);
    }
  }

  /* ---------- DELETE SERVICE ---------- */

  async function confirmDelete() {
    if (!deleteTarget || deleting) return;

    setDeleting(true);

    try {
      const response = await fetch("/api/services", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId: deleteTarget.serviceId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete service.");
      }

      await loadServices(false);

      setDeleteTarget(null);
      showNotice("Service deleted successfully.");
    } catch (error) {
      console.error("Deleting service failed:", error);
      setDeleteTarget(null);
      showNotice(error.message || "Unable to delete service.");
    } finally {
      setDeleting(false);
    }
  }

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
              const active = item.href === "/services";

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
          Services
        </h1>

        <button
          type="button"
          aria-label="Search"
          onClick={() => document.getElementById("service-search")?.focus()}
          className="text-[#6B382B]"
        >
          <Icon name="search" className="h-6 w-6" />
        </button>
      </header>

      {/* PAGE CONTENT */}

      <div className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">

        {/* PAGE TITLE */}

        <div className="mb-6 hidden md:block">
          <h1 className="text-3xl font-extrabold text-[#4A211F]">
            Services
          </h1>

          <p className="mt-1 text-sm text-[#89796D]">
            View and manage your event packages and services.
          </p>
        </div>

        {/* SUMMARY CARDS */}

        <div className="mb-5 grid grid-cols-3 gap-3">

          <div className="rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] p-3 shadow-[0_4px_16px_rgba(74,33,31,0.04)] md:p-4">
            <p className="text-[10px] font-semibold text-[#89796D] md:text-xs">
              Total Services
            </p>
            <p className="mt-2 text-xl font-extrabold text-[#4A211F] md:text-2xl">
              {services.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] p-3 shadow-[0_4px_16px_rgba(74,33,31,0.04)] md:p-4">
            <p className="text-[10px] font-semibold text-[#496B45] md:text-xs">
              Available
            </p>
            <p className="mt-2 text-xl font-extrabold text-[#496B45] md:text-2xl">
              {availableCount}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] p-3 shadow-[0_4px_16px_rgba(74,33,31,0.04)] md:p-4">
            <p className="text-[10px] font-semibold text-[#A64D45] md:text-xs">
              Unavailable
            </p>
            <p className="mt-2 text-xl font-extrabold text-[#A64D45] md:text-2xl">
              {unavailableCount}
            </p>
          </div>

        </div>

        {/* SEARCH + ADD SERVICE */}

        <div className="flex flex-wrap items-center gap-3">

          <div className="flex min-w-[12rem] flex-1 items-center gap-3 rounded-xl border border-[#E5D8C8] bg-[#FFFDF8] px-4 py-3 md:max-w-md">
            <Icon name="search" className="h-5 w-5 text-[#89796D]" />

            <input
              id="service-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search services..."
              className="w-full bg-transparent text-sm text-[#42332D] outline-none placeholder:text-[#A99A8D]"
            />
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 rounded-xl bg-[#4A211F] px-5 py-3 text-xs font-semibold text-[#FFFDF8] shadow-md transition hover:bg-[#6B382B]"
          >
            <Icon name="plus" className="h-4 w-4" />
            Add Service
          </button>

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

        {/* LOADING */}

        {loading && (
          <div className="mt-8 rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] py-12 text-center text-sm text-[#89796D]">
            <Icon name="loader-circle" className="mx-auto mb-3 h-6 w-6 animate-spin" />
            Loading services from database...
          </div>
        )}

        {/* ERROR */}

        {!loading && loadError && (
          <div className="mt-8 rounded-2xl border border-[#F5DEDA] bg-[#FFFDF8] p-6 text-center">
            <p className="text-sm font-semibold text-[#A64D45]">
              Unable to load services.
            </p>

            <p className="mt-2 text-xs text-[#89796D]">
              {loadError}
            </p>

            <button
              type="button"
              onClick={() => loadServices()}
              className="mt-4 rounded-lg bg-[#4A211F] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {/* SERVICE CARDS */}

        {!loading && !loadError && (
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">

            {visible.map((service) => (
              <article
                key={service.serviceId}
                className="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-4 shadow-[0_4px_16px_rgba(74,33,31,0.06)] transition hover:shadow-[0_6px_18px_rgba(74,33,31,0.10)]"
              >

                <div className="flex items-start justify-between gap-3">

                  <div className="min-w-0">

                    <p className="text-[11px] font-bold text-[#6B382B]">
                      SERVICE #{String(service.serviceId).padStart(3, "0")}
                    </p>

                    <h2 className="mt-1 text-sm font-bold text-[#42332D] md:text-base">
                      {service.serviceName}
                    </h2>

                    <p className="mt-2 flex items-center gap-2 text-[11px] text-[#89796D] md:text-xs">
                      <Icon name="layers" className="h-3.5 w-3.5 shrink-0 text-[#6B382B]" />
                      {service.category || "Uncategorized"}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-[#6B382B] md:text-xs">
                      <Icon name="wallet" className="h-3.5 w-3.5 shrink-0 text-[#6B382B]" />
                      {formatCurrency(service.price)}
                    </p>

                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-3">

                    <span
                      className={`rounded-md px-2.5 py-1 text-[10px] font-semibold ${
                        STATUS_STYLES[service.availabilityStatus] ||
                        "bg-[#EDE3D5] text-[#6B382B]"
                      }`}
                    >
                      {service.availabilityStatus}
                    </span>

                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5D8C8] bg-[#EDE3D5] text-[#4A211F]">
                      <Icon name="briefcase-business" className="h-5 w-5" />
                    </span>

                  </div>

                </div>

                {/* ACTIONS */}

                <div className="mt-3 flex justify-end gap-2 border-t border-[#E5D8C8] pt-3">

                  <button
                    type="button"
                    onClick={() => openEdit(service)}
                    className="flex items-center gap-1.5 rounded-md bg-[#EDE3D5] px-3 py-1.5 text-[11px] font-semibold text-[#6B382B] transition hover:bg-[#E5D8C8]"
                  >
                    <Icon name="edit" className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(service)}
                    className="flex items-center gap-1.5 rounded-md bg-[#F5DEDA] px-3 py-1.5 text-[11px] font-semibold text-[#A64D45] transition hover:bg-[#EFD0CA]"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                    Delete
                  </button>

                </div>

              </article>
            ))}

          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !loadError && visible.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-[#D8C8B6] bg-[#FFFDF8] py-12 text-center text-sm text-[#89796D]">
            {services.length === 0
              ? "No services have been added yet."
              : "No services found."}
          </p>
        )}

      </div>

      {/* ADD / EDIT MODAL */}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241512]/50 p-3">

          <form
            onSubmit={handleSave}
            noValidate
            className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFDF8] p-5 shadow-xl"
          >

            <div className="mb-5 flex items-center justify-between">

              <div>
                <h2 className="text-base font-extrabold text-[#4A211F]">
                  {editingId ? "Edit Service" : "Add New Service"}
                </h2>

                <p className="mt-1 text-xs text-[#89796D]">
                  {editingId
                    ? "Update the information of this service."
                    : "Enter the details of your new service."}
                </p>
              </div>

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

            <div className="space-y-4">

              {/* SERVICE NAME */}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Service Name
                </label>

                <input
                  type="text"
                  maxLength={100}
                  value={form.serviceName}
                  onChange={(event) =>
                    updateField("serviceName", event.target.value)
                  }
                  placeholder="e.g. Venue Only"
                  className={inputClass}
                />

                {errors.serviceName && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.serviceName}
                  </p>
                )}
              </div>

              {/* CATEGORY */}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Category
                </label>

                <input
                  type="text"
                  maxLength={50}
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  placeholder="e.g. Package"
                  className={inputClass}
                />

                {errors.category && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.category}
                  </p>
                )}
              </div>

              {/* PRICE */}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Price (PHP)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(event) =>
                    updateField("price", event.target.value)
                  }
                  placeholder="e.g. 9950.00"
                  className={inputClass}
                />

                {errors.price && (
                  <p className="mt-1 text-[11px] text-red-500">
                    {errors.price}
                  </p>
                )}
              </div>

              {/* AVAILABILITY */}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#42332D]">
                  Availability Status
                </label>

                <select
                  value={form.availabilityStatus}
                  onChange={(event) =>
                    updateField("availabilityStatus", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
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
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Add Service"}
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
              Delete service?
            </h2>

            <p className="mt-2 text-sm text-[#89796D]">
              You are about to delete{" "}
              <strong className="text-[#42332D]">
                {deleteTarget.serviceName}
              </strong>
              . This action cannot be undone.
            </p>

            <p className="mt-2 text-xs text-[#89796D]">
              Services connected to existing reservations cannot be permanently deleted.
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
                {deleting ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAV */}

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md items-center justify-around rounded-t-2xl border border-[#E5D8C8] bg-[#FFFDF8] px-3 py-2 shadow-[0_-4px_16px_rgba(74,33,31,0.08)] md:hidden">

        {NAV.map((item) => {
          const active = item.href === "/services";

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
