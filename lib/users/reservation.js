"use client";

import { useSyncExternalStore } from "react";

const KEY = "eventique_reservations";
const CHANGED = "reservations:changed";
const EMPTY = [];

let cache = { raw: null, parsed: EMPTY };

function read() {
  const raw = localStorage.getItem(KEY);
  if (raw !== cache.raw) {
    let parsed = EMPTY;
    try {
      parsed = raw ? JSON.parse(raw) : EMPTY;
    } catch {
      parsed = EMPTY;
    }
    cache = { raw, parsed };
  }
  return cache.parsed;
}

function subscribe(callback) {
  window.addEventListener(CHANGED, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CHANGED, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getReservations() {
  if (typeof window === "undefined") return EMPTY;
  return read();
}

// data ex: { name, packageName, price, eventDate: "2026-06-15" }
export function addReservation(data) {
  const item = {
    id: String(Date.now()),
    createdAt: new Date().toISOString(),
    status: "pending",
    ...data,
  };
  localStorage.setItem(KEY, JSON.stringify([...read(), item]));
  window.dispatchEvent(new Event(CHANGED));
  return item;
}

export function useReservations() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}