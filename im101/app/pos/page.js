"use client";

import { useState } from "react";

export default function POSPage() {

  // STATES
  const [cart, setCart] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);

  // Other states and calculations go here.

  // YOUR confirmPayment FUNCTION GOES HERE
  function confirmPayment() {
    if (cart.length === 0) return;

    if (paymentMethod === "Cash" && !validCash) {
      return;
    }

    const newReceipt = {
      id: "TXN-" + new Date().getTime().toString().slice(-6),
      date: new Date().toLocaleString(),
      items: cart.map((item) => ({ ...item })),
      subtotal,
      vat,
      total,
      payment:
        paymentMethod === "Cash"
          ? "Cash"
          : paymentSubMethod,
      received:
        paymentMethod === "Cash"
          ? Number(cashReceived)
          : 0,
      change:
        paymentMethod === "Cash"
          ? change
          : 0,
    };

    try {
      const savedReceipts = JSON.parse(
        localStorage.getItem("amariReceipts") || "[]"
      );

      const receiptList = Array.isArray(savedReceipts)
        ? savedReceipts
        : [];

      localStorage.setItem(
        "amariReceipts",
        JSON.stringify([newReceipt, ...receiptList])
      );

    } catch (error) {
      console.error("Unable to save receipt:", error);
      return;
    }

    setReceipt(newReceipt);
    setPaymentOpen(false);
    setReceiptOpen(true);
    setCart([]);
  }

  // POS DESIGN
  return (
    <main className="min-h-screen bg-white">
      <h1>Point of Sale</h1>

      {/* Put your existing POS design here */}

    </main>
  );
}