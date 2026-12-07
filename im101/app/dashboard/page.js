
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function money(value) {
  return "₱" + Number(value || 0).toFixed(2);
}

const navItems = [
  { name: "Dashboard", icon: "▦", href: "/dashboard" },
  { name: "Point of Sale", icon: "🛒", href: "/pos" },
  { name: "Inventory", icon: "▣", href: "/inventory" },
  { name: "Receipt", icon: "🧾", href: "/receipt" },
  { name: "Sales Reports", icon: "▤", href: "/reports" },
  { name: "Settings", icon: "⚙", href: "/settings" },
];

export default function DashboardPage() {
  const router = useRouter();

  // STATES
  const [currentUser, setCurrentUser] = useState(null);
  const [receipts, setReceipts] = useState([]);
  const [checking, setChecking] = useState(true);

  // LOAD USER AND RECEIPTS
  useEffect(() => {
    function loadDashboardData() {
      // CHECK LOGGED-IN USER
      try {
        const savedUser = localStorage.getItem("amariCurrentUser");

        if (!savedUser) {
          router.replace("/login");
          return;
        }

        const user = JSON.parse(savedUser);

        if (!user || !user.username) {
          localStorage.removeItem("amariCurrentUser");
          router.replace("/login");
          return;
        }

        setCurrentUser(user);
        setChecking(false);

      } catch (error) {
        console.error("Login checking error:", error);
        localStorage.removeItem("amariCurrentUser");
        router.replace("/login");
        return;
      }

      // LOAD POS TRANSACTIONS
      try {
        const savedReceipts = JSON.parse(
          localStorage.getItem("amariReceipts") || "[]"
        );

        setReceipts(
          Array.isArray(savedReceipts) ? savedReceipts : []
        );

      } catch (error) {
        console.error("Receipt loading error:", error);
        setReceipts([]);
      }
    }

    loadDashboardData();

    // UPDATE WHEN BROWSER STORAGE CHANGES
    window.addEventListener("storage", loadDashboardData);

    return () => {
      window.removeEventListener("storage", loadDashboardData);
    };

  }, [router]);

  // SIGN OUT
  function handleSignOut() {
    localStorage.removeItem("amariCurrentUser");
    router.replace("/login");
  }

  // LOADING SCREEN
  if (checking || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm text-gray-500">
          Loading Dashboard...
        </p>
      </div>
    );
  }

  // TODAY'S DATE
  const today = new Date().toDateString();

  // TODAY'S TRANSACTIONS
  const todayReceipts = receipts.filter((receipt) => {
    const transactionDate = new Date(receipt.date);

    return (
      !Number.isNaN(transactionDate.getTime()) &&
      transactionDate.toDateString() === today
    );
  });

  // TODAY'S SALES
  const todaySales = todayReceipts.reduce(
    (sum, receipt) => sum + Number(receipt.total || 0),
    0
  );

  // TOTAL TRANSACTIONS
  const totalTransactions = receipts.length;

  // TOTAL RECORDED SALES
  const totalSales = receipts.reduce(
    (sum, receipt) => sum + Number(receipt.total || 0),
    0
  );

  // AVERAGE ORDER VALUE
  const averageOrderValue =
    totalTransactions > 0
      ? totalSales / totalTransactions
      : 0;

  // RECENT TRANSACTIONS
  const recentTransactions = receipts.slice(0, 5);

  return (
    <main className="flex min-h-screen bg-white text-gray-800">

      {/* SIDEBAR */}
      <aside className="flex w-60 shrink-0 flex-col border-r border-green-100 bg-[#f0f9f1] max-md:w-16">

        {/* BRAND */}
        <div className="border-b border-green-100 px-4 py-5">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-300 to-pink-300">
              🍦
            </div>

            <div className="max-md:hidden">
              <h2 className="text-sm font-bold text-blue-900">
                {"Amari's Scoops & Savors"}
              </h2>

              <p className="text-xs text-gray-500">
                POS with Inventory Management
              </p>
            </div>

          </div>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-2 px-3 py-5">

          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              title={item.name}
              className={`flex items-center gap-3 rounded-md px-3 py-3 text-sm transition ${
                item.name === "Dashboard"
                  ? "bg-blue-700 font-semibold text-white"
                  : "text-gray-700 hover:bg-green-100"
              }`}
            >

              <span className="w-5 text-center text-base">
                {item.icon}
              </span>

              <span className="max-md:hidden">
                {item.name}
              </span>

            </Link>
          ))}

        </nav>

        {/* USER PROFILE */}
        <div className="border-t border-green-100 p-4 max-md:px-2">

          <div className="mb-3 flex items-center gap-2">

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-200 text-sm">
              👤
            </div>

            <div className="min-w-0 max-md:hidden">

              <p className="truncate text-xs font-semibold">
                {currentUser.fullName || currentUser.username}
              </p>

              <p className="text-xs text-gray-500">
                {currentUser.role || "Cashier"}
              </p>

            </div>

          </div>

          {/* SIGN OUT */}
          <button
            type="button"
            onClick={handleSignOut}
            className="block w-full rounded-md px-2 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
          >
            ↪ <span className="max-md:hidden">Sign Out</span>
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}
      <section className="min-w-0 flex-1">

        {/* HEADER */}
        <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4 md:px-8">

          <div>
            <h1 className="text-base font-bold text-gray-800">
              ▦ Dashboard
            </h1>

            <p className="text-xs text-gray-500">
              Overview of your store performance
            </p>
          </div>

          <p className="text-xs text-gray-500">
            Store Overview
          </p>

        </header>

        {/* DASHBOARD BODY */}
        <div className="p-5 md:p-8">

          {/* WELCOME MESSAGE */}
          <div className="mb-6">

            <h2 className="text-xl font-bold text-gray-800">
              Welcome, {currentUser.fullName || currentUser.username}! 👋
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {"Here's what's happening at your store today."}
            </p>

          </div>

          {/* STATISTICS CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {/* TODAY'S SALES */}
            <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4 shadow-sm">

              <div className="mb-3 flex items-center justify-between">

                <p className="text-xs font-medium text-gray-600">
                  {"Today's Sales"}
                </p>

                <span className="text-sm text-gray-500">
                  ₱
                </span>

              </div>

              <h3 className="text-2xl font-bold text-blue-800">
                {money(todaySales)}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                {todayReceipts.length} transactions today
              </p>

            </div>

            {/* TOTAL TRANSACTIONS */}
            <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4 shadow-sm">

              <div className="mb-3 flex items-center justify-between">

                <p className="text-xs font-medium text-gray-600">
                  Total Transactions
                </p>

                <span className="text-sm text-gray-500">
                  ▤
                </span>

              </div>

              <h3 className="text-2xl font-bold text-gray-800">
                {totalTransactions}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                All recorded transactions
              </p>

            </div>

            {/* LOW STOCK ALERTS */}
            <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4 shadow-sm">

              <div className="mb-3 flex items-center justify-between">

                <p className="text-xs font-medium text-gray-600">
                  Low Stock Alerts
                </p>

                <span className="text-sm text-red-500">
                  ⚠
                </span>

              </div>

              <h3 className="text-2xl font-bold text-red-500">
                —
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Inventory connection pending
              </p>

            </div>

            {/* AVERAGE ORDER VALUE */}
            <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4 shadow-sm">

              <div className="mb-3 flex items-center justify-between">

                <p className="text-xs font-medium text-gray-600">
                  Avg Order Value
                </p>

                <span className="text-sm text-gray-500">
                  ↗
                </span>

              </div>

              <h3 className="text-2xl font-bold text-gray-800">
                {money(averageOrderValue)}
              </h3>

              <p className="mt-1 text-xs text-gray-500">
                Per transaction
              </p>

            </div>

          </div>

          {/* RECENT TRANSACTIONS AND LOW STOCK */}
          <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-5">

            {/* RECENT TRANSACTIONS */}
            <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-5 xl:col-span-3">

              <div className="mb-5 flex items-center justify-between">

                <div>
                  <h3 className="text-sm font-bold text-gray-800">
                    Recent Transactions
                  </h3>

                  <p className="text-xs text-gray-500">
                    Latest sales activity
                  </p>
                </div>

                <Link
                  href="/receipt"
                  className="text-xs font-semibold text-blue-800 hover:underline"
                >
                  View All
                </Link>

              </div>

              <div className="space-y-4">

                {recentTransactions.length > 0 ? (

                  recentTransactions.map((transaction, index) => (
                    <div
                      key={transaction.id || index}
                      className="flex items-center justify-between gap-3 border-b border-green-100 pb-3 last:border-0"
                    >

                      <div>

                        <p className="text-xs font-semibold text-gray-700">
                          {transaction.id || "Transaction"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {transaction.date || "Date unavailable"}
                        </p>

                      </div>

                      <div className="text-right">

                        <p className="text-sm font-bold text-blue-800">
                          {money(transaction.total)}
                        </p>

                        <p className="text-xs text-gray-500">
                          {transaction.payment || "Not specified"}
                        </p>

                      </div>

                    </div>
                  ))

                ) : (

                  <div className="flex min-h-32 items-center justify-center text-center">

                    <p className="text-xs text-gray-400">
                      No transactions yet. Start a sale in POS.
                    </p>

                  </div>

                )}

              </div>

            </div>

            {/* LOW STOCK ALERTS */}
            <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-5 xl:col-span-2">

              <div className="mb-5 flex items-center gap-2">

                <span className="text-red-500">
                  ⚠
                </span>

                <div>
                  <h3 className="text-sm font-bold text-gray-800">
                    Low Stock Alerts
                  </h3>

                  <p className="text-xs text-gray-500">
                    Products need attention
                  </p>
                </div>

              </div>

              <div className="flex min-h-32 flex-col items-center justify-center text-center">

                <p className="text-xs text-gray-400">
                  Inventory alerts are not connected yet.
                </p>

                <Link
                  href="/inventory"
                  className="mt-3 text-xs font-semibold text-blue-800 hover:underline"
                >
                  Go to Inventory
                </Link>

              </div>

            </div>

          </div>

          {/* FOOTER */}
          <p className="mt-6 text-center text-xs text-gray-400">
            {"Amari's Scoops & Savors POS System"}
          </p>

        </div>

      </section>

    </main>
  );
}
