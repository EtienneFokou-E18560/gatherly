export const EVENT_TYPES = [
  { value: "wedding", label: "Wedding" },
  { value: "birthday", label: "Birthday" },
  { value: "baby_shower", label: "Baby shower" },
  { value: "graduation", label: "Graduation" },
  { value: "engagement", label: "Engagement" },
  { value: "corporate", label: "Corporate" },
  { value: "anniversary", label: "Anniversary" },
  { value: "religious", label: "Religious celebration" },
  { value: "reunion", label: "Reunion" },
  { value: "dinner", label: "Dinner party" },
  { value: "memorial", label: "Memorial" },
  { value: "holiday", label: "Holiday event" },
  { value: "custom", label: "Other" },
] as const;

export type EventType = (typeof EVENT_TYPES)[number]["value"];

export const LOCATION_TYPES = [
  { value: "physical", label: "Physical" },
  { value: "virtual", label: "Virtual" },
  { value: "hybrid", label: "Hybrid" },
] as const;

export const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Anchorage",
  "Pacific/Honolulu",
  "America/Toronto",
  "America/Vancouver",
  "Europe/London",
  "UTC",
] as const;

export const FONT_OPTIONS = [
  "Cormorant Garamond",
  "Playfair Display",
  "Libre Baskerville",
  "Great Vibes",
  "Outfit",
  "Inter",
  "DM Sans",
  "Montserrat",
] as const;

export const STYLE_TAGS = [
  "modern",
  "minimal",
  "luxury",
  "floral",
  "elegant",
  "fun",
  "kids",
  "professional",
  "seasonal",
  "formal",
  "casual",
] as const;

export const INVITATION_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&family=Inter:wght@400;500;600&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@400;500;600&family=Outfit:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap";
