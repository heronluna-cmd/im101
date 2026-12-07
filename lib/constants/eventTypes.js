// Usba ang "image" base sa kung unsa gyud ang picture sa matag number.
// Ang files naa direkta sa: public/  (path: "/25.jpg")
// Kung null ang image, emoji + gradient ang mugawas.
export const EVENT_TYPES = {
  Birthday: {
    image: "/25.jpg",
    emoji: "🎂",
    bg: "from-amber-900 via-amber-700 to-yellow-400",
  },
  Wedding: {
    image: "/26.jpg",
    emoji: "💍",
    bg: "from-rose-900 via-rose-700 to-pink-400",
  },
  Debut: {
    image: "/27.jpg",
    emoji: "👗",
    bg: "from-pink-900 via-pink-700 to-rose-400",
  },
  "Corporate Event": {
    image: "/29.jpg",
    emoji: "💼",
    bg: "from-slate-900 via-slate-700 to-blue-500",
  },
  "Seminar / Conference": {
    image: "/30.jpg",
    emoji: "🎤",
    bg: "from-blue-950 via-blue-800 to-indigo-500",
  },
  "New Year": {
    image: "/31.jpg",
    emoji: "🎆",
    bg: "from-indigo-950 via-violet-800 to-yellow-400",
  },
  Christmas: {
    image: "/32.jpg",
    emoji: "🎄",
    bg: "from-green-950 via-green-700 to-red-600",
  },
  "Christmas Party": {
    image: "/33.jpg",
    emoji: "🎅",
    bg: "from-red-950 via-red-700 to-green-600",
  },
  "Product Launch": {
    image: null,
    emoji: "🚀",
    bg: "from-fuchsia-950 via-purple-800 to-pink-500",
  },
  Other: {
    image: null,
    emoji: "🎉",
    bg: "from-purple-950 via-purple-800 to-indigo-500",
  },
};

export const TYPE_NAMES = Object.keys(EVENT_TYPES);

// Dili sensitibo sa gagmay/dagko nga letra (pananglitan "christmas party" = "Christmas Party")
export const getEventType = (type) => {
  if (EVENT_TYPES[type]) return EVENT_TYPES[type];

  const wanted = String(type || "").trim().toLowerCase();
  const key = Object.keys(EVENT_TYPES).find((k) => k.toLowerCase() === wanted);

  return EVENT_TYPES[key] || EVENT_TYPES.Other;
};