
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./icon";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { name: "Point of Sale", href: "/pos", icon: "pos" },
  { name: "Inventory", href: "/inventory", icon: "inventory" },
  { name: "Receipt", href: "/receipt", icon: "receipt" },
  { name: "Sales Reports", href: "/reports", icon: "reports" },
  { name: "Settings", href: "/settings", icon: "settings" },
];

export default function AppShell({ children }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-white">

      <header className="sticky top-0 z-50 border-b border-green-100 bg-[#f0f9f1]">
        <nav className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-4">

          <Link
            href="/dashboard"
            className="shrink-0 text-lg font-bold text-blue-900"
          >
            {"Amari's Scoops & Savors"}
          </Link>

          <div className="flex items-center gap-1 overflow-x-auto">

            {navigation.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
                    active
                      ? "bg-blue-800 text-white"
                      : "text-gray-600 hover:bg-green-100"
                  }`}
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}

          </div>

        </nav>
      </header>

      <main className="mx-auto max-w-[1400px]">
        {children}
      </main>

    </div>
  );
}
