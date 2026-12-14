import type { Profile } from "@/lib/types";

export const DEFAULT_PROFILE: Profile = {
  name: "Abubakr Odilov",
  title: "Software Developer & AI Enthusiast",
  bio: "I’m interested in building thoughtful digital experiences through programming, artificial intelligence and web development — and exploring how technology can meet creativity.",
  location: null,
  avatar_url: null,
  availability_label: null,
};

export const DEFAULT_SOCIAL_LINKS = [
  { platform: "Telegram", label: "@ReymonJJK", url: "https://t.me/ReymonJJK", icon: "telegram", is_public: true, display_order: 1 },
  { platform: "Instagram", label: "@goldenzt_", url: "https://instagram.com/goldenzt_", icon: "instagram", is_public: true, display_order: 2 },
  { platform: "GitHub", label: "GitHub", url: "https://github.com/odilovabubakr34-ship-it", icon: "github", is_public: true, display_order: 3 },
];

export const CORE_FOCUSES = [
  { number: "01", title: "Programming", detail: "Turning ideas and logic into useful, considered software." },
  { number: "02", title: "Artificial Intelligence", detail: "Exploring intelligent systems and AI-powered experiences." },
  { number: "03", title: "Web Development", detail: "Creating clear, responsive and purposeful digital spaces." },
];
