
"use client";

import { useState } from "react";

const initialProducts = [
  { id: 1, name: "Black Forest MilkTea", sku: "BV-01", category: "Beverages", price: 49, stock: 19, min_stock: 5, image: "🥤" },
  { id: 2, name: "Butterscotch", sku: "BV-02", category: "Beverages", price: 49, stock: 20, min_stock: 5, image: "☕" },
  { id: 3, name: "Blue Lemonade", sku: "BV-03", category: "Beverages", price: 49, stock: 20, min_stock: 5, image: "🥤" },
  { id: 4, name: "Caramel Latte Frappe", sku: "BV-04", category: "Beverages", price: 49, stock: 19, min_stock: 5, image: "🧋" },
  { id: 5, name: "Caramel Latte", sku: "BV-05", category: "Beverages", price: 49, stock: 20, min_stock: 5, image: "🥛" },
  { id: 6, name: "Caramel Macchiato", sku: "BV-06", category: "Beverages", price: 49, stock: 20, min_stock: 5, image: "☕" },
  { id: 7, name: "Cheese Burger", sku: "FD-01", category: "Food", price: 50, stock: 19, min_stock: 5, image: "🍔" },
  { id: 8, name: "Cookies N Cream Milkshake", sku: "IC-01", category: "Ice Cream", price: 49, stock: 20, min_stock: 5, image: "🍦" },
];

const initialIngredients = [
  { id: 1, name: "Buns", unit: "pack", current_stock: 20, minimum_stock: 5 },
  { id: 2, name: "Cheese", unit: "pack", current_stock: 20, minimum_stock: 5 },
  { id: 3, name: "Chocolate Powder", unit: "kg", current_stock: 3, minimum_stock: 5 },
  { id: 4, name: "Cookies N Cream Powder", unit: "kg", current_stock: 5, minimum_stock: 2 },
  { id: 5, name: "Cup", unit: "pack", current_stock: 5, minimum_stock: 2 },
  { id: 6, name: "Matcha Powder", unit: "kg", current_stock: 2, minimum_stock: 5 },
  { id: 7, name: "Mayonnaise", unit: "L", current_stock: 1, minimum_stock: 2 },
].map((item) => ({
  ...item,
  added_date: new Date().toISOString(),
  updated_date: new Date().toISOString(),
  is_active: true,
}));

const categories = [
  "All",
  "Beverages",
  "Food",
  "Ice Cream",
  "Snacks",
];

function formatPeso(value) {
  return "₱" + Number(value).toFixed(2);
}

function formatDate(value) {
  return new Date(value).toLocaleString();
}

export default function InventoryPage() {
  const [activeTab, setActiveTab] = useState("Products");

  const [products, setProducts] = useState(initialProducts);
  const [ingredients, setIngredients] = useState(initialIngredients);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({});

  // OPEN ADD MODAL
  function openAddModal() {
    setEditingId(null);

    if (activeTab === "Products") {
      setForm({
        name: "",
        sku: "",
        category: "Beverages",
        price: "",
        stock: "",
        min_stock: 5,
        image: "🥤",
      });
    } else {
      setForm({
        name: "",
        unit: "pack",
        current_stock: "",
        minimum_stock: 5,
      });
    }

    setShowModal(true);
  }

  // OPEN EDIT MODAL
  function openEditModal(item) {
    setEditingId(item.id);
    setForm({ ...item });
    setShowModal(true);
  }

  // HANDLE INPUT CHANGES
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  // SAVE PRODUCT OR INGREDIENT
  function handleSave(event) {
    event.preventDefault();

    const now = new Date().toISOString();

    if (activeTab === "Products") {
      const productData = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
        min_stock: Number(form.min_stock),
        updated_at: now,
        is_active: true,
      };

      if (editingId !== null) {
        setProducts((current) =>
          current.map((item) =>
            item.id === editingId
              ? { ...item, ...productData }
              : item
          )
        );
      } else {
        setProducts((current) => [
          ...current,
          {
            ...productData,
            id: Date.now(),
            created_at: now,
          },
        ]);
      }
    } else {
      const ingredientData = {
        ...form,
        current_stock: Number(form.current_stock),
        minimum_stock: Number(form.minimum_stock),
        updated_date: now,
        is_active: true,
      };

      if (editingId !== null) {
        setIngredients((current) =>
          current.map((item) =>
            item.id === editingId
              ? { ...item, ...ingredientData }
              : item
          )
        );
      } else {
        setIngredients((current) => [
          ...current,
          {
            ...ingredientData,
            id: Date.now(),
            added_date: now,
          },
        ]);
      }
    }

    setShowModal(false);
    setEditingId(null);
  }

  // DELETE ITEM
  function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmed) return;

    if (activeTab === "Products") {
      setProducts((current) =>
        current.filter((item) => item.id !== id)
      );
    } else {
      setIngredients((current) =>
        current.filter((item) => item.id !== id)
      );
    }
  }

  // EXPORT CSV
  function handleExport() {
    const rows =
      activeTab === "Products" ? products : ingredients;

    if (rows.length === 0) return;

    const headers = Object.keys(rows[0]);

    const csv = [
      headers.join(","),
      ...rows.map((item) =>
        headers
          .map((header) =>
            '"' + String(item[header] ?? "").replace(/"/g, '""') + '"'
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      activeTab.toLowerCase() + "-inventory.csv";

    link.click();
    URL.revokeObjectURL(url);
  }

  // FILTER PRODUCTS
  const filteredProducts = products.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.sku.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      filterCategory === "All" ||
      item.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  // FILTER INGREDIENTS
  const filteredIngredients = ingredients.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockProducts = products.filter(
    (item) => item.stock <= item.min_stock
  ).length;

  const lowStockIngredients = ingredients.filter(
    (item) => item.current_stock <= item.minimum_stock
  ).length;

  return (
    <main className="min-h-screen bg-white text-gray-800">

      {/* HEADER */}
      <header className="flex items-center justify-between border-b border-gray-200 px-5 py-4 md:px-8">

        <div>
          <h1 className="text-base font-bold">
            ▣ Inventory Management
          </h1>

          <p className="text-xs text-gray-500">
            Manage your products and stock
          </p>
        </div>

        <div className="flex gap-2">

          <button
            type="button"
            onClick={handleExport}
            className="rounded-md border border-gray-200 px-3 py-2 text-xs hover:bg-gray-50"
          >
            ⇩ Export
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="rounded-md bg-blue-800 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-900"
          >
            + Add {activeTab === "Products" ? "Product" : "Ingredient"}
          </button>

        </div>
      </header>

      {/* MAIN CONTENT */}
      <section className="p-4 md:p-8">

        {/* TABS */}
        <div className="mb-4 flex gap-1">

          <button
            type="button"
            onClick={() => {
              setActiveTab("Products");
              setSearch("");
              setFilterCategory("All");
            }}
            className={`rounded-md px-4 py-2 text-xs font-semibold ${
              activeTab === "Products"
                ? "bg-blue-800 text-white"
                : "bg-green-50 text-gray-700 hover:bg-green-100"
            }`}
          >
            Products
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("Ingredients");
              setSearch("");
              setFilterCategory("All");
            }}
            className={`rounded-md px-4 py-2 text-xs font-semibold ${
              activeTab === "Ingredients"
                ? "bg-blue-800 text-white"
                : "bg-green-50 text-gray-700 hover:bg-green-100"
            }`}
          >
            Ingredients
          </button>

        </div>

        {/* INVENTORY PANEL */}
        <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4 shadow-sm md:p-5">

          {/* SEARCH AND FILTER */}
          <div className="mb-5 flex flex-col gap-3 md:flex-row">

            <input
              type="text"
              placeholder={
                activeTab === "Products"
                  ? "⌕  Search products..."
                  : "⌕  Search ingredients..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-md border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500"
            />

            {activeTab === "Products" && (
              <select
                value={filterCategory}
                onChange={(e) =>
                  setFilterCategory(e.target.value)
                }
                className="rounded-md border border-gray-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            )}

          </div>

          {/* PRODUCTS TABLE */}
          {activeTab === "Products" && (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[750px] text-left">

                <thead>
                  <tr className="border-b border-green-200 text-[11px] text-gray-500">
                    <th className="px-3 py-3 font-medium">Product</th>
                    <th className="px-3 py-3 font-medium">SKU</th>
                    <th className="px-3 py-3 font-medium">Category</th>
                    <th className="px-3 py-3 font-medium">Price</th>
                    <th className="px-3 py-3 font-medium">Stock</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 text-center font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((item) => {
                    const lowStock = item.stock <= item.min_stock;

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-green-100 text-[11px] hover:bg-green-50"
                      >

                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center border border-gray-200 bg-white text-lg">
                              {item.image || "📦"}
                            </div>

                            <span className="font-medium">
                              {item.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-3 text-gray-600">
                          {item.sku}
                        </td>

                        <td className="px-3 py-3 text-gray-600">
                          {item.category}
                        </td>

                        <td className="px-3 py-3 font-semibold">
                          {formatPeso(item.price)}
                        </td>

                        <td className="px-3 py-3">
                          {item.stock} / {item.min_stock} min
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                              lowStock
                                ? "bg-red-100 text-red-700"
                                : "bg-blue-800 text-white"
                            }`}
                          >
                            {lowStock ? "Low Stock" : "In Stock"}
                          </span>
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex justify-center gap-3">

                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Edit product"
                              className="text-blue-700 hover:text-blue-900"
                            >
                              ✎
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              title="Delete product"
                              className="text-red-500 hover:text-red-700"
                            >
                              ♲
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>

              {filteredProducts.length === 0 && (
                <p className="py-10 text-center text-xs text-gray-500">
                  No products found.
                </p>
              )}

            </div>
          )}

          {/* INGREDIENTS TABLE */}
          {activeTab === "Ingredients" && (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px] text-left">

                <thead>
                  <tr className="border-b border-green-200 text-[11px] text-gray-500">
                    <th className="px-3 py-3 font-medium">Ingredient</th>
                    <th className="px-3 py-3 font-medium">Unit</th>
                    <th className="px-3 py-3 font-medium">Stock</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Date Added / Time</th>
                    <th className="px-3 py-3 font-medium">Last Updated</th>
                    <th className="px-3 py-3 text-center font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredIngredients.map((item) => {
                    const lowStock =
                      item.current_stock <= item.minimum_stock;

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-green-100 text-[11px] hover:bg-green-50"
                      >

                        <td className="px-3 py-3 font-medium">
                          {item.name}
                        </td>

                        <td className="px-3 py-3">
                          {item.unit}
                        </td>

                        <td className="px-3 py-3">
                          {item.current_stock} / {item.minimum_stock} min
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
                              lowStock
                                ? "bg-red-100 text-red-700"
                                : "bg-blue-800 text-white"
                            }`}
                          >
                            {lowStock ? "Low Stock" : "In Stock"}
                          </span>
                        </td>

                        <td className="px-3 py-3 text-gray-500">
                          {formatDate(item.added_date)}
                        </td>

                        <td className="px-3 py-3 text-gray-500">
                          {formatDate(item.updated_date)}
                        </td>

                        <td className="px-3 py-3">
                          <div className="flex justify-center gap-3">

                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Edit ingredient"
                              className="text-blue-700"
                            >
                              ✎
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              title="Delete ingredient"
                              className="text-red-500"
                            >
                              ♲
                            </button>

                          </div>
                        </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

              {filteredIngredients.length === 0 && (
                <p className="py-10 text-center text-xs text-gray-500">
                  No ingredients found.
                </p>
              )}

            </div>
          )}

        </div>

        {/* INVENTORY SUMMARY */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

          <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4">
            <p className="text-xs text-gray-500">Product Low Stock Alerts</p>
            <p className="mt-1 text-xl font-bold text-red-600">
              {lowStockProducts}
            </p>
          </div>

          <div className="rounded-lg border border-green-100 bg-[#f0f9f1] p-4">
            <p className="text-xs text-gray-500">Ingredient Low Stock Alerts</p>
            <p className="mt-1 text-xl font-bold text-red-600">
              {lowStockIngredients}
            </p>
          </div>

        </div>

      </section>

      {/* ADD / EDIT MODAL */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-base font-bold text-gray-800">
                {editingId !== null ? "Edit" : "Add"}{" "}
                {activeTab === "Products" ? "Product" : "Ingredient"}
              </h2>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-xl text-gray-400 hover:text-gray-800"
              >
                ×
              </button>

            </div>

            <form onSubmit={handleSave} className="space-y-4">

              {/* NAME */}
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {activeTab === "Products" ? "Product Name" : "Ingredient Name"}
                </label>

                <input
                  name="name"
                  type="text"
                  value={form.name || ""}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                  placeholder="Enter name"
                />
              </div>

              {activeTab === "Products" ? (
                <>
                  {/* SKU */}
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      SKU
                    </label>

                    <input
                      name="sku"
                      value={form.sku || ""}
                      onChange={handleChange}
                      required
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-600"
                      placeholder="Example: BV-09"
                    />
                  </div>

                  {/* CATEGORY */}
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Category
                    </label>

                    <select
                      name="category"
                      value={form.category || "Beverages"}
                      onChange={handleChange}
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                    >
                      {categories.filter((item) => item !== "All").map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* PRICE */}
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Price (₱)
                    </label>

                    <input
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price ?? ""}
                      onChange={handleChange}
                      required
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>

                  {/* STOCK */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium">
                        Stock
                      </label>

                      <input
                        name="stock"
                        type="number"
                        min="0"
                        value={form.stock ?? ""}
                        onChange={handleChange}
                        required
                        className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium">
                        Minimum Stock
                      </label>

                      <input
                        name="min_stock"
                        type="number"
                        min="0"
                        value={form.min_stock ?? 5}
                        onChange={handleChange}
                        required
                        className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>

                  {/* IMAGE ICON */}
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Product Icon
                    </label>

                    <input
                      name="image"
                      value={form.image || ""}
                      onChange={handleChange}
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                      placeholder="Example: 🍦"
                    />
                  </div>
                </>
              ) : (
                <>
                  {/* UNIT */}
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Unit
                    </label>

                    <select
                      name="unit"
                      value={form.unit || "pack"}
                      onChange={handleChange}
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                    >
                      <option value="pack">pack</option>
                      <option value="kg">kg</option>
                      <option value="gram">gram</option>
                      <option value="L">L</option>
                      <option value="ml">ml</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </div>

                  {/* INGREDIENT STOCK */}
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Current Stock
                    </label>

                    <input
                      name="current_stock"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.current_stock ?? ""}
                      onChange={handleChange}
                      required
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Minimum Stock
                    </label>

                    <input
                      name="minimum_stock"
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.minimum_stock ?? 5}
                      onChange={handleChange}
                      required
                      className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none"
                    />
                  </div>
                </>
              )}

              {/* MODAL BUTTONS */}
              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-md border border-gray-300 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-md bg-blue-800 py-2.5 text-xs font-semibold text-white hover:bg-blue-900"
                >
                  {editingId !== null ? "Save Changes" : "Add Item"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </main>
  );
}
