"use client";

import { useState } from "react";
import { getEventType } from "@/lib/constants/eventTypes";

export default function EventImage({ type, className = "" }) {
  const look = getEventType(type);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br text-4xl ${look.bg} ${className}`}
    >
      {look.image && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={look.image}
          alt={type}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        look.emoji
      )}
    </div>
  );
}