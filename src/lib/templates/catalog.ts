import {
  clonePageConfig,
  createSection,
  DEFAULT_THEME,
  type PageConfig,
  type Theme,
} from "@/lib/page-schema";

export type TemplateMeta = {
  id: string;
  key: string;
  name: string;
  category: string;
  description: string;
  previewUrl: string;
  tags: string[];
  isPremium: boolean;
  configuration: PageConfig;
};

function theme(partial: Partial<Theme>): Theme {
  return { ...DEFAULT_THEME, ...partial };
}

const IMG = {
  wedding: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80",
  flowers: "https://images.unsplash.com/photo-1522673607200-164a1a6ba64b?auto=format&fit=crop&w=1600&q=80",
  tablescape: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1600&q=80",
  gala: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=80",
  balloons: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=80",
  kids: "https://images.unsplash.com/photo-1464349095431-bb4255c6878e?auto=format&fit=crop&w=1600&q=80",
  cake: "https://images.unsplash.com/photo-1558636508-e0db3814bd1d?auto=format&fit=crop&w=1600&q=80",
  night: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80",
  nursery: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1600&q=80",
  botanicBaby: "https://images.unsplash.com/photo-1470116945706-e6bf5d5b6ca2?auto=format&fit=crop&w=1600&q=80",
  graduation: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1600&q=80",
  campus: "https://images.unsplash.com/photo-1627556704302-bd73ac1fdf4b?auto=format&fit=crop&w=1600&q=80",
  conference: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=80",
  launch: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=80",
  network: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1600&q=80",
};

function classicInvitation(opts: {
  theme: Theme;
  kicker: string;
  title: string;
  subtitle: string;
  dateLine: string;
  imageUrl: string;
  venue: string;
  address: string;
  hosts: { name: string; role?: string }[];
  extra?: PageConfig["sections"];
}): PageConfig {
  return {
    theme: opts.theme,
    sections: [
      createSection(
        "hero",
        {
          kicker: opts.kicker,
          title: opts.title,
          subtitle: opts.subtitle,
          dateLine: opts.dateLine,
          imageUrl: opts.imageUrl,
          overlay: 0.4,
        },
        "hero",
      ),
      createSection("countdown", { label: "Until the celebration" }, "countdown"),
      createSection(
        "event_details",
        {
          title: "The details",
          dateLine: opts.dateLine,
          timeLine: "4:00 PM – 10:00 PM",
          locationLine: opts.venue,
        },
        "details",
      ),
      createSection(
        "location",
        {
          heading: "Location",
          venue: opts.venue,
          address: opts.address,
          parking: "Parking details will be shared closer to the date.",
        },
        "location",
      ),
      createSection(
        "schedule",
        {
          heading: "Schedule",
          items: [
            { time: "4:00 PM", title: "Welcome" },
            { time: "5:00 PM", title: "Main event" },
            { time: "7:00 PM", title: "Dinner & toasts" },
          ],
        },
        "schedule",
      ),
      createSection("hosts", { heading: "Hosts", items: opts.hosts }, "hosts"),
      ...(opts.extra ?? []),
      createSection(
        "rsvp",
        {
          heading: "Kindly reply",
          body: "Please let us know if you can join. We hope to see you there.",
        },
        "rsvp",
      ),
      createSection(
        "faq",
        {
          heading: "A few questions",
          items: [
            {
              question: "Can I bring a guest?",
              answer: "Your invitation will note whether a plus-one is included.",
            },
            {
              question: "What should I wear?",
              answer: "Check the dress code on this page, or reach out to the hosts.",
            },
          ],
        },
        "faq",
      ),
      createSection(
        "contact",
        {
          heading: "Questions?",
          email: "hosts@example.com",
          note: "We are happy to help with travel or accessibility needs.",
        },
        "contact",
      ),
    ],
  };
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "11111111-1111-4111-8111-111111111001",
    key: "timeless-elegance",
    name: "Timeless Elegance",
    category: "wedding",
    description: "Classic serif typography and ivory tones for a formal wedding.",
    previewUrl: IMG.wedding,
    tags: ["elegant", "formal", "luxury"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#3D3229",
        secondary: "#D4C4A8",
        accent: "#8A6A3B",
        background: "#F8F4EE",
        headingFont: "Cormorant Garamond",
        bodyFont: "Libre Baskerville",
        buttonStyle: "outline",
      }),
      kicker: "The wedding of",
      title: "Emma & Daniel",
      subtitle: "Request the pleasure of your company",
      dateLine: "Saturday, June 12, 2027",
      imageUrl: IMG.wedding,
      venue: "The Ashford Estate",
      address: "1200 Garden Way, Charleston, SC",
      hosts: [
        { name: "Emma Cole", role: "Bride" },
        { name: "Daniel Reyes", role: "Groom" },
      ],
      extra: [
        createSection(
          "dress_code",
          { heading: "Attire", text: "Black-tie optional. Garden-friendly heels suggested." },
          "dress",
        ),
        createSection(
          "registry",
          {
            heading: "Registry",
            items: [
              { name: "Zola", url: "https://www.zola.com" },
              { name: "Williams Sonoma", url: "https://www.williams-sonoma.com" },
            ],
          },
          "registry",
        ),
      ],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111002",
    key: "botanical-romance",
    name: "Botanical Romance",
    category: "wedding",
    description: "Lush florals and sage greens for an outdoor ceremony.",
    previewUrl: IMG.flowers,
    tags: ["floral", "elegant", "seasonal"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#3F5D4E",
        secondary: "#C9D5C0",
        accent: "#8B4D55",
        background: "#F4F7F2",
        headingFont: "Playfair Display",
        bodyFont: "DM Sans",
      }),
      kicker: "Join us among the blooms",
      title: "Ava & Miles",
      subtitle: "A garden wedding celebration",
      dateLine: "Sunday, May 16, 2027",
      imageUrl: IMG.flowers,
      venue: "Wilder Botanical Gardens",
      address: "88 Bloom Street, Portland, OR",
      hosts: [
        { name: "Ava Chen", role: "Partner" },
        { name: "Miles Harper", role: "Partner" },
      ],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111003",
    key: "modern-minimal",
    name: "Modern Minimal",
    category: "wedding",
    description: "Clean lines, generous space, and contemporary type.",
    previewUrl: IMG.tablescape,
    tags: ["modern", "minimal"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#1F1F1F",
        secondary: "#E8E4DF",
        accent: "#B08D57",
        background: "#FFFcf8",
        headingFont: "Outfit",
        bodyFont: "Outfit",
        buttonStyle: "solid",
        borderRadius: "none",
      }),
      kicker: "Together",
      title: "Sam & Riley",
      subtitle: "An intimate modern wedding",
      dateLine: "Friday, September 10, 2027",
      imageUrl: IMG.tablescape,
      venue: "Atelier Hall",
      address: "14 Mercer Street, New York, NY",
      hosts: [
        { name: "Sam Okonkwo", role: "Partner" },
        { name: "Riley James", role: "Partner" },
      ],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111004",
    key: "black-tie",
    name: "Black Tie",
    category: "wedding",
    description: "Evening glamour with ink, gold, and candlelight.",
    previewUrl: IMG.gala,
    tags: ["luxury", "formal", "elegant"],
    isPremium: true,
    configuration: classicInvitation({
      theme: theme({
        primary: "#111111",
        secondary: "#C4A574",
        accent: "#C4A574",
        background: "#161616",
        text: "#F4EFE6",
        headingFont: "Cormorant Garamond",
        bodyFont: "Inter",
        buttonStyle: "outline",
      }),
      kicker: "Black tie",
      title: "Victoria & James",
      subtitle: "An evening wedding reception",
      dateLine: "Saturday, October 2, 2027",
      imageUrl: IMG.gala,
      venue: "The Grand Ballroom",
      address: "1 Civic Plaza, Chicago, IL",
      hosts: [
        { name: "Victoria Lang", role: "Bride" },
        { name: "James Whitaker", role: "Groom" },
      ],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111005",
    key: "celebration",
    name: "Celebration",
    category: "birthday",
    description: "Bright, joyful, and ready for a milestone party.",
    previewUrl: IMG.balloons,
    tags: ["fun", "casual"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#C45C4A",
        secondary: "#F3D9A4",
        accent: "#2F6F6A",
        background: "#FFF8F2",
        headingFont: "Playfair Display",
        bodyFont: "Outfit",
        buttonStyle: "pill",
      }),
      kicker: "Let's celebrate",
      title: "Maya is turning 30",
      subtitle: "Dinner, dancing, and a very good cake",
      dateLine: "Saturday, April 18, 2027",
      imageUrl: IMG.balloons,
      venue: "Harbor Loft",
      address: "450 Pier Avenue, San Diego, CA",
      hosts: [{ name: "Maya Patel", role: "Birthday guest of honor" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111006",
    key: "kids-adventure",
    name: "Kids Adventure",
    category: "birthday",
    description: "Playful colors for a children's birthday party.",
    previewUrl: IMG.kids,
    tags: ["kids", "fun", "casual"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#2B6CB0",
        secondary: "#F6C945",
        accent: "#E85D4C",
        background: "#FFF9E9",
        headingFont: "Outfit",
        bodyFont: "Outfit",
        buttonStyle: "pill",
      }),
      kicker: "You're invited to",
      title: "Leo's 7th birthday",
      subtitle: "Games, snacks, and a treasure hunt",
      dateLine: "Sunday, March 7, 2027",
      imageUrl: IMG.kids,
      venue: "Sunnydale Park Pavilion",
      address: "22 Oak Lane, Austin, TX",
      hosts: [{ name: "The Nguyen family", role: "Hosts" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111007",
    key: "milestone",
    name: "Milestone",
    category: "birthday",
    description: "Warm and refined for 40ths, 50ths, and beyond.",
    previewUrl: IMG.cake,
    tags: ["elegant", "formal"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#5C3A2E",
        secondary: "#E2C9A5",
        accent: "#8B4D55",
        background: "#FBF6F0",
        headingFont: "Cormorant Garamond",
        bodyFont: "Libre Baskerville",
      }),
      kicker: "Fifty years of",
      title: "Celebrating Helen",
      subtitle: "A dinner in honor of a remarkable milestone",
      dateLine: "Saturday, November 6, 2027",
      imageUrl: IMG.cake,
      venue: "Olive & Vine",
      address: "90 Heritage Road, Nashville, TN",
      hosts: [{ name: "The Brooks family", role: "Hosts" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111008",
    key: "night-out",
    name: "Night Out",
    category: "birthday",
    description: "City-night energy for cocktails and dancing.",
    previewUrl: IMG.night,
    tags: ["modern", "fun", "casual"],
    isPremium: true,
    configuration: classicInvitation({
      theme: theme({
        primary: "#1B1030",
        secondary: "#E8B4CB",
        accent: "#F2D083",
        background: "#120C1C",
        text: "#F7F1EA",
        headingFont: "Playfair Display",
        bodyFont: "Montserrat",
      }),
      kicker: "After dark",
      title: "Jordan's birthday night",
      subtitle: "Cocktails at nine. Dancing until whenever.",
      dateLine: "Friday, July 23, 2027",
      imageUrl: IMG.night,
      venue: "Neon Room",
      address: "210 Broadway, Los Angeles, CA",
      hosts: [{ name: "Jordan Ellis", role: "Host" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111009",
    key: "little-star",
    name: "Little Star",
    category: "baby_shower",
    description: "Soft moonlight tones for a baby shower.",
    previewUrl: IMG.nursery,
    tags: ["elegant", "seasonal"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#5A6E8C",
        secondary: "#E8DCC8",
        accent: "#D4A5A5",
        background: "#F7F4F0",
        headingFont: "Cormorant Garamond",
        bodyFont: "DM Sans",
      }),
      kicker: "A little star is on the way",
      title: "Baby shower for Priya",
      subtitle: "Brunch, blessings, and baby games",
      dateLine: "Saturday, February 13, 2027",
      imageUrl: IMG.nursery,
      venue: "Lumen House",
      address: "15 Willow Court, Seattle, WA",
      hosts: [{ name: "Anita Sharma", role: "Host" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111010",
    key: "botanical-baby",
    name: "Botanical Baby",
    category: "baby_shower",
    description: "Greenery and cream for a garden baby shower.",
    previewUrl: IMG.botanicBaby,
    tags: ["floral", "casual"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#4E6A50",
        secondary: "#E4D7C5",
        accent: "#A15C58",
        background: "#F3F6F1",
        headingFont: "Playfair Display",
        bodyFont: "Outfit",
      }),
      kicker: "Growing our family",
      title: "A shower for Taylor",
      subtitle: "Please join us in the garden",
      dateLine: "Sunday, April 25, 2027",
      imageUrl: IMG.botanicBaby,
      venue: "The Greenhouse",
      address: "400 Fern Road, Madison, WI",
      hosts: [{ name: "Casey Wright", role: "Host" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111011",
    key: "class-of-2027",
    name: "Class of 2027",
    category: "graduation",
    description: "Proud, contemporary, and photo-forward.",
    previewUrl: IMG.graduation,
    tags: ["modern", "fun"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#1E3A5F",
        secondary: "#E8C547",
        accent: "#1E3A5F",
        background: "#F6F3EC",
        headingFont: "Outfit",
        bodyFont: "Outfit",
      }),
      kicker: "Class of 2027",
      title: "Celebrate Noah",
      subtitle: "Graduation party after the ceremony",
      dateLine: "Saturday, May 22, 2027",
      imageUrl: IMG.graduation,
      venue: "Backyard at the Alvarez home",
      address: "18 Maple Drive, Columbus, OH",
      hosts: [{ name: "The Alvarez family", role: "Hosts" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111012",
    key: "academic-classic",
    name: "Academic Classic",
    category: "graduation",
    description: "Traditional campus styling for a formal reception.",
    previewUrl: IMG.campus,
    tags: ["formal", "elegant", "professional"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#2C1810",
        secondary: "#C4A574",
        accent: "#6B1D1D",
        background: "#F8F4EA",
        headingFont: "Libre Baskerville",
        bodyFont: "Libre Baskerville",
        buttonStyle: "outline",
      }),
      kicker: "With pride",
      title: "Honoring Dr. Amara Wells",
      subtitle: "A reception following commencement",
      dateLine: "Sunday, May 23, 2027",
      imageUrl: IMG.campus,
      venue: "Faculty Club",
      address: "1 University Ave, Boston, MA",
      hosts: [{ name: "The Wells family", role: "Hosts" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111013",
    key: "executive-event",
    name: "Executive Event",
    category: "corporate",
    description: "Polished and restrained for leadership gatherings.",
    previewUrl: IMG.conference,
    tags: ["professional", "minimal", "formal"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#1F2A2E",
        secondary: "#D5D0C8",
        accent: "#3F5D4E",
        background: "#F5F4F1",
        headingFont: "Outfit",
        bodyFont: "Inter",
        borderRadius: "sm",
        buttonStyle: "solid",
      }),
      kicker: "You are invited",
      title: "Annual leadership dinner",
      subtitle: "Northwind Partners",
      dateLine: "Thursday, January 21, 2027",
      imageUrl: IMG.conference,
      venue: "The Meridian Club",
      address: "500 Market Street, Dallas, TX",
      hosts: [{ name: "Northwind Partners", role: "Host" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111014",
    key: "product-launch",
    name: "Product Launch",
    category: "corporate",
    description: "High-energy layout for a launch or showcase.",
    previewUrl: IMG.launch,
    tags: ["modern", "professional"],
    isPremium: true,
    configuration: classicInvitation({
      theme: theme({
        primary: "#0F3D3E",
        secondary: "#E7F0C3",
        accent: "#E4572E",
        background: "#F3F7F4",
        headingFont: "Montserrat",
        bodyFont: "Inter",
      }),
      kicker: "First look",
      title: "Introducing Lumen 2",
      subtitle: "A product launch evening with demos and drinks",
      dateLine: "Wednesday, March 3, 2027",
      imageUrl: IMG.launch,
      venue: "Studio 12",
      address: "88 Innovation Way, San Francisco, CA",
      hosts: [{ name: "Lumen Studio", role: "Host" }],
    }),
  },
  {
    id: "11111111-1111-4111-8111-111111111015",
    key: "networking-night",
    name: "Networking Night",
    category: "corporate",
    description: "Approachable professional evening mixer.",
    previewUrl: IMG.network,
    tags: ["professional", "casual", "modern"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#24305E",
        secondary: "#F8E9A1",
        accent: "#A8D0DB",
        background: "#F7F6F2",
        headingFont: "Outfit",
        bodyFont: "DM Sans",
      }),
      kicker: "Connect",
      title: "Spring networking night",
      subtitle: "Meet neighbors across the industry",
      dateLine: "Tuesday, April 6, 2027",
      imageUrl: IMG.network,
      venue: "River & Stone",
      address: "300 Waterfront, Denver, CO",
      hosts: [{ name: "Gatherly Events", role: "Host" }],
    }),
  },
];

export const STARTERS: TemplateMeta[] = [
  {
    id: "22222222-2222-4222-8222-222222222001",
    key: "blank",
    name: "Blank Page",
    category: "custom",
    description: "Start with an empty canvas.",
    previewUrl: IMG.tablescape,
    tags: ["minimal"],
    isPremium: false,
    configuration: { theme: theme({}), sections: [] },
  },
  {
    id: "22222222-2222-4222-8222-222222222002",
    key: "minimal-invitation",
    name: "Minimal Invitation",
    category: "custom",
    description: "Hero, details, and RSVP — nothing extra.",
    previewUrl: IMG.tablescape,
    tags: ["minimal"],
    isPremium: false,
    configuration: {
      theme: theme({ headingFont: "Outfit", bodyFont: "Outfit", borderRadius: "none" }),
      sections: [
        createSection("hero", { title: "You're invited", subtitle: "Join us", overlay: 0.25 }, "hero"),
        createSection("event_details", {}, "details"),
        createSection("rsvp", {}, "rsvp"),
      ],
    },
  },
  {
    id: "22222222-2222-4222-8222-222222222003",
    key: "photo-first",
    name: "Photo First",
    category: "custom",
    description: "Lead with a full-bleed photograph.",
    previewUrl: IMG.wedding,
    tags: ["modern"],
    isPremium: false,
    configuration: {
      theme: theme({}),
      sections: [
        createSection("hero", { title: "Save the date", imageUrl: IMG.wedding, overlay: 0.45 }, "hero"),
        createSection("gallery", { urls: [IMG.flowers, IMG.tablescape, IMG.gala] }, "gallery"),
        createSection("event_details", {}, "details"),
        createSection("rsvp", {}, "rsvp"),
      ],
    },
  },
  {
    id: "22222222-2222-4222-8222-222222222004",
    key: "formal-event",
    name: "Formal Event",
    category: "custom",
    description: "A complete formal invitation structure.",
    previewUrl: IMG.gala,
    tags: ["formal", "elegant"],
    isPremium: false,
    configuration: classicInvitation({
      theme: theme({
        primary: "#2C241B",
        secondary: "#D4C4A8",
        headingFont: "Cormorant Garamond",
        bodyFont: "Libre Baskerville",
        buttonStyle: "outline",
      }),
      kicker: "You are cordially invited",
      title: "An evening gathering",
      subtitle: "Dinner and remarks",
      dateLine: "Saturday, June 12, 2027",
      imageUrl: IMG.gala,
      venue: "The venue",
      address: "Add your address",
      hosts: [{ name: "The hosts" }],
    }),
  },
  {
    id: "22222222-2222-4222-8222-222222222005",
    key: "simple-rsvp",
    name: "Simple RSVP Page",
    category: "custom",
    description: "A focused page for collecting responses.",
    previewUrl: IMG.conference,
    tags: ["minimal", "professional"],
    isPremium: false,
    configuration: {
      theme: theme({ headingFont: "Outfit", bodyFont: "Outfit" }),
      sections: [
        createSection("heading", { text: "Please RSVP", level: 1 }, "heading"),
        createSection(
          "text",
          { text: "We hope you can join us. Share your response below." },
          "text",
        ),
        createSection("event_details", {}, "details"),
        createSection("rsvp", { heading: "Your response" }, "rsvp"),
      ],
    },
  },
];

export function getTemplateById(id: string) {
  return [...TEMPLATES, ...STARTERS].find((template) => template.id === id);
}

export function getTemplateByKey(key: string) {
  return [...TEMPLATES, ...STARTERS].find((template) => template.key === key);
}

export function pageFromTemplate(id: string): PageConfig {
  const template = getTemplateById(id);
  if (!template) {
    return clonePageConfig({ theme: { ...DEFAULT_THEME }, sections: [] });
  }
  return clonePageConfig(template.configuration);
}
