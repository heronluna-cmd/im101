
"use client";

import { useState } from "react";

const products = [
  { id: 1, name: "Black Forest Milktea", category: "Beverages", price: 49, stock: 19, image: "🥤" },
  { id: 2, name: "Blue Lemonade", category: "Beverages", price: 49, stock: 20, image: "🧋" },
  { id: 3, name: "Butterscotch", category: "Beverages", price: 49, stock: 20, image: "☕" },
  { id: 4, name: "Caramel Latte", category: "Beverages", price: 49, stock: 20, image: "🥛" },
  { id: 5, name: "Caramel Latte Frappe", category: "Beverages", price: 49, stock: 20, image: "🧋" },
  { id: 6, name: "Caramel Macchiato", category: "Beverages", price: 49, stock: 20, image: "☕" },
  { id: 7, name: "Caramel Macchiato Frappe", category: "Beverages", price: 49, stock: 20, image: "🥤" },
  { id: 8, name: "Cheese Burger BITI", category: "Food", price: 50, stock: 19, image: "🍔" },
  { id: 9, name: "Cookies N Cream Milkshake", category: "Ice Cream", price: 49, stock: 20, image: "🍦" },
  { id: 10, name: "Cookies N Cream MilkTea", category: "Beverages", price: 49, stock: 20, image: "🥛" },
];

const categories = ["All", "Beverages", "Food", "Ice Cream"];

function money(value) {
  return "₱" + value.toFixed(2);
}

export default function POSPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [paymentSubMethod, setPaymentSubMethod] = useState("GCash");
  const [cashReceived, setCashReceived] = useState("");
  const [receipt, setReceipt] = useState(null);

  // CART TOTALS
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const subtotal = total / 1.12;
  const vat = total - subtotal;
  const change = Math.max(0, Number(cashReceived || 0) - total);

  const validCash = Number(cashReceived || 0) >= total;

  // SEARCH AND CATEGORY FILTER
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // ADD PRODUCT
  function addToCart(product) {
    setCart((current) => {
      const existing = current.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  }

  // UPDATE QUANTITY
  function updateQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // REMOVE ITEM
  function removeItem(id) {
    setCart((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  // OPEN PAYMENT
  function openPayment() {
    if (cart.length === 0) return;

    setPaymentMethod("Cash");
    setCashReceived("");
    setPaymentSubMethod("GCash");
    setPaymentOpen(true);
  }


  function confirmPayment() {
    if (cart.length === 0) return;

    if (paymentMethod === "Cash" && !validCash) return;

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
      : "E-Payment (" + paymentSubMethod + ")",
  cashReceived:
    paymentMethod === "Cash" ? Number(cashReceived) : null,
  change:
    paymentMethod === "Cash" ? change : 0,
};

    setReceipt(newReceipt);
    setPaymentOpen(false);
    setReceiptOpen(true);
    setCart([]);
  }

  return (
    <main className="min-h-screen bg-white text-gray-800">

      {/* PAGE HEADER */}
      <header className="flex h-14 items-center justify-between border-b border-gray-200 px-5">

        <div className="flex items-center gap-3">
          <span className="text-lg text-gray-500">☰</span>

          <div>
            <h1 className="text-sm font-bold">
              Point of Sale
            </h1>

            <p className="text-[10px] text-gray-500">
              Select products to add to cart
            </p>
          </div>
        </div>

      </header>

      {/* MAIN POS LAYOUT */}
      <div className="grid min-h-[calc(100vh-56px)] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px]">

        {/* LEFT SIDE: PRODUCT SECTION */}
        <section className="min-w-0 p-4">

          {/* SEARCH AND CATEGORIES */}
          <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center">

            {/* SEARCH */}
            <div className="flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="⌕   Search products..."
                className="w-full rounded-md border border-transparent bg-white px-3 py-2 text-xs outline-none placeholder:text-gray-500 focus:border-blue-300"
              />
            </div>

            {/* CATEGORY BUTTONS */}
            <div className="flex flex-wrap gap-1.5">

              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`rounded-md px-3 py-2 text-[10px] font-medium transition ${
                    category === item
                      ? "bg-blue-800 text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-green-50"
                  }`}
                >
                  {item}
                </button>
              ))}

            </div>
          </div>

          {/* PRODUCT CARDS */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => addToCart(product)}
                className="flex min-h-[188px] flex-col rounded-lg border border-[#e0eee0] bg-[#f1faf1] p-2.5 text-center shadow-sm transition hover:border-blue-300 hover:shadow-md"
              >

                {/* PRODUCT IMAGE */}
                <div className="mb-2 flex h-20 items-center justify-center rounded-md bg-white">
                  <div className="flex h-12 w-12 items-center justify-center border border-gray-300 bg-white text-3xl">
                    {product.image}
                  </div>
                </div>

                {/* PRODUCT NAME */}
                <h3 className="flex min-h-9 items-center justify-center text-[10px] font-medium leading-tight text-gray-800">
                  {product.name}
                </h3>

                {/* PRODUCT PRICE */}
                <p className="mt-1 text-sm font-bold text-blue-800">
                  {money(product.price)}
                </p>

                {/* STOCK */}
                <span className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[9px] text-gray-500">
                  {product.stock} left
                </span>

              </button>
            ))}

          </div>

          {filteredProducts.length === 0 && (
            <div className="mt-10 text-center text-sm text-gray-400">
              No products found.
            </div>
          )}

        </section>

        {/* RIGHT SIDE: CART */}
        <aside className="flex min-h-[550px] flex-col border-l border-[#deeddd] bg-[#f0faef]">

          {/* CART HEADER */}
          <div className="flex items-center justify-between border-b border-[#deeddd] px-4 py-4">

            <h2 className="text-sm font-bold text-gray-800">
              Cart
            </h2>

            <button
              type="button"
              onClick={() => setCart([])}
              title="Clear cart"
              className="text-gray-500 hover:text-red-500"
            >
              ♙
            </button>

          </div>

          {/* CART ITEMS */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">

            {cart.length === 0 ? (

              <div className="flex h-56 flex-col items-center justify-center text-center">
                <span className="mb-3 text-4xl text-gray-400">
                  🛒
                </span>

                <p className="text-xs text-gray-500">
                  Your cart is empty
                </p>

              </div>

            ) : (

              cart.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#deeddd] bg-white p-3 shadow-sm"
                >

                  <div className="flex items-center justify-between gap-2">

                    <div className="flex min-w-0 items-center gap-2">

                      <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-gray-200 bg-white text-xl">
                        {item.image}
                      </div>

                      <p className="truncate text-[10px] font-medium text-gray-700">
                        {item.name}
                      </p>

                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-gray-400 hover:text-red-500"
                      aria-label={"Remove " + item.name}
                    >
                      ×
                    </button>

                  </div>

                  {/* QUANTITY AND PRICE */}
                  <div className="mt-2 flex items-center justify-between">

                    <div className="flex items-center gap-2">

                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        className="h-5 w-5 rounded border border-gray-200 text-xs hover:bg-gray-100"
                      >
                        −
                      </button>

                      <span className="text-[10px]">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        className="h-5 w-5 rounded border border-gray-200 text-xs hover:bg-gray-100"
                      >
                        +
                      </button>

                    </div>

                    <p className="text-[10px] font-bold text-blue-800">
                      {money(item.price * item.quantity)}
                    </p>

                  </div>

                </div>
              ))

            )}

          </div>

          {/* CART SUMMARY */}
          <div className="border-t border-[#deeddd] bg-[#f0faef] p-4">

            <div className="mb-2 flex items-center justify-between">

              <span className="text-xs font-bold text-gray-800">
                Total
              </span>

              <span className="text-base font-bold text-blue-800">
                {money(total)}
              </span>

            </div>

            <div className="mb-1 flex justify-between text-[10px] text-gray-500">
              <span>VAT-Exempt / Base Amount</span>
              <span>{money(subtotal)}</span>
            </div>

            <div className="mb-4 flex justify-between text-[10px] text-gray-500">
              <span>VAT (12%)</span>
              <span>{money(vat)}</span>
            </div>

            <button
              type="button"
              onClick={openPayment}
              disabled={cart.length === 0}
              className="w-full rounded-md bg-blue-800 py-2.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Proceed to Payment
            </button>

          </div>

        </aside>
      </div>

      {/* PAYMENT MODAL */}
      {paymentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3">

          <div className="max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-xl">

            <div className="flex items-center justify-between border-b p-4">
              <div>
                <h2 className="text-sm font-bold">
                  Complete Transaction
                </h2>
                <p className="text-[10px] text-gray-500">
                  Review your order and select a payment method.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPaymentOpen(false)}
                className="text-gray-500"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">

              {/* RECEIPT PREVIEW */}
              <div>
                <h3 className="mb-3 text-center text-xs font-semibold">
                  Receipt Preview
                </h3>

                <div className="rounded-lg border p-4">

                  <div className="text-center">
                    <h3 className="text-sm font-bold">
                      {"Amari's Scoops & Savors"}
                    </h3>
                    <p className="text-[10px] text-gray-500">
                      Official Receipt Preview
                    </p>
                  </div>

                  <div className="my-3 border-t border-dashed" />

                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="mb-2 flex justify-between gap-2 text-xs"
                    >
                      <span>{item.name} × {item.quantity}</span>
                      <span>{money(item.price * item.quantity)}</span>
                    </div>
                  ))}

                  <div className="my-3 border-t border-dashed" />

                  <div className="flex justify-between text-xs">
                    <span>Subtotal</span>
                    <span>{money(subtotal)}</span>
                  </div>

                  <div className="mt-2 flex justify-between text-xs">
                    <span>VAT (12%)</span>
                    <span>{money(vat)}</span>
                  </div>

                  <div className="mt-3 flex justify-between text-sm font-bold">
                    <span>Total</span>
                    <span>{money(total)}</span>
                  </div>

                  <p className="mt-5 text-center text-[10px] text-gray-400">
                    Thank you for your purchase!
                  </p>

                </div>
              </div>

              {/* PAYMENT OPTIONS */}
              <div>

                <h3 className="mb-3 text-xs font-semibold">
                  Payment Method
                </h3>

                <div className="mb-4 grid grid-cols-2 gap-2">

                  {["Cash", "E-Payment"].map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`rounded-md py-2 text-xs ${
                        paymentMethod === method
                          ? "bg-blue-800 text-white"
                          : "border border-gray-200 text-gray-600"
                      }`}
                    >
                      {method}
                    </button>
                  ))}

                </div>

                {paymentMethod === "Cash" ? (

                  <div className="rounded-lg border p-4">

                    <label className="mb-2 block text-xs font-medium">
                      Cash Received
                    </label>

                    <input
                      type="number"
                      min="0"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      placeholder="Enter amount"
                      className="mb-4 w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-700"
                    />

                    <div className="grid grid-cols-3 gap-2">
                      {[50, 100, 150, 200, 500, 1000].map((amount) => (
                        <button
                          key={amount}
                          type="button"
                          onClick={() => setCashReceived(String(amount))}
                          className="rounded border py-2 text-xs hover:bg-green-50"
                        >
                          ₱{amount}
                        </button>
                      ))}
                    </div>

                    <div className="mt-4 space-y-2 border-t pt-3 text-xs">

                      <div className="flex justify-between">
                        <span>Total Amount</span>
                        <span>{money(total)}</span>
                      </div>

                      <div className="flex justify-between">
                        <span>Cash Received</span>
                        <span>{money(Number(cashReceived || 0))}</span>
                      </div>

                      <div className="flex justify-between font-bold">
                        <span>Change</span>
                        <span className="text-green-600">
                          {money(change)}
                        </span>
                      </div>

                    </div>

                    {cashReceived !== "" && !validCash && (
                      <p className="mt-3 text-xs text-red-500">
                        Insufficient cash.
                      </p>
                    )}

                  </div>

                ) : (

                  <div className="rounded-lg border p-4">

                    <p className="mb-3 text-xs font-semibold">
                      E-Payment Method
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {["GCash", "Maya"].map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentSubMethod(method)}
                          className={`rounded-md py-2 text-xs ${
                            paymentSubMethod === method
                              ? "bg-blue-800 text-white"
                              : "border border-gray-200"
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 flex min-h-40 flex-col items-center justify-center rounded-lg bg-green-50 p-4 text-center">

                      <span className="text-5xl">
                        ▦
                      </span>

                      <p className="mt-3 text-sm font-bold text-blue-800">
                        {paymentSubMethod}
                      </p>

                      <p className="mt-2 text-xs text-gray-500">
                        Official shop QR code will be added here.
                      </p>

                      <p className="mt-3 text-sm font-bold">
                        {money(total)}
                      </p>

                    </div>

                    <p className="mt-3 text-[10px] text-gray-400">
                      Demo only. No actual electronic payment is processed.
                    </p>

                  </div>
                )}

                <button
                  type="button"
                  onClick={confirmPayment}
                  disabled={
                    paymentMethod === "Cash" && !validCash
                  }
                  className="mt-4 w-full rounded-md bg-blue-800 py-3 text-xs font-semibold text-white hover:bg-blue-900 disabled:bg-gray-300"
                >
                  Confirm Payment
                </button>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* RECEIPT PREVIEW */}
      {receiptOpen && receipt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-3">

          <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">

            <div id="receipt-content">

              <div className="text-center">
                <h2 className="text-sm font-bold">
                  {"Amari's Scoops & Savors"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Official Receipt
                </p>

                <p className="mt-3 text-xs">
                  Transaction: {receipt.id}
                </p>

                <p className="text-xs">
                  Date: {receipt.date}
                </p>

                <p className="text-xs">
                  Payment: {receipt.payment}
                </p>
              </div>

              <div className="my-4 border-t border-dashed" />

              {receipt.items.map((item) => (
                <div
                  key={item.id}
                  className="mb-2 flex justify-between gap-2 text-xs"
                >
                  <span>{item.name} × {item.quantity}</span>
                  <span>{money(item.price * item.quantity)}</span>
                </div>
              ))}

              <div className="my-4 border-t border-dashed" />

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{money(receipt.subtotal)}</span>
                </div>

                <div className="flex justify-between">
                  <span>VAT (12%)</span>
                  <span>{money(receipt.vat)}</span>
                </div>

                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>{money(receipt.total)}</span>
                </div>

                {receipt.payment === "Cash" && (
                  <>
                    <div className="flex justify-between">
                      <span>Cash Received</span>
                      <span>{money(receipt.received)}</span>
                    </div>

                    <div className="flex justify-between font-bold text-green-600">
                      <span>Change</span>
                      <span>{money(receipt.change)}</span>
                    </div>
                  </>
                )}
              </div>

              <p className="mt-5 text-center text-xs text-gray-500">
                Thank you for your purchase!
              </p>

            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setReceiptOpen(false)}
                className="flex-1 rounded-md border py-2 text-xs"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 rounded-md bg-blue-800 py-2 text-xs font-semibold text-white"
              >
                Print Receipt
              </button>
            </div>

          </div>
        </div>
      )}

    </main>
  );
}
