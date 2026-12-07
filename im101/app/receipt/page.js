"use client";

import { useEffect, useState } from "react";

export default function ReceiptPage() {
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("amariReceipts") || "[]"
      );

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReceipts(Array.isArray(saved) ? saved : []);

    } catch (error) {
      console.error("Unable to load receipts:", error);

      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReceipts([]);
    }
  }, []);

  return (
    <main className="min-h-screen bg-white text-gray-800">
      <h1 className="p-5 text-xl font-bold">
        Receipt Management
      </h1>

      {/* Ilagay dito ang Receipt History design mo */}

    </main>
  );
}