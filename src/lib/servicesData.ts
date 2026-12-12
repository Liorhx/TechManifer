export type ServiceCategory =
  | "website"
  | "app"
  | "seo"
  | "hosting-domain"
  | "maintenance"
  | "custom";

export type PaymentType =
  | "advance"
  | "milestone"
  | "final"
  | "retainer"
  | "invoice";

export interface AgencyService {
  id: ServiceCategory;
  title: string;
  tagline: string;
  description: string;
  startingPriceInr: number;
  highlights: string[];
}

export const AGENCY_SERVICES: AgencyService[] = [
  {
    id: "website",
    title: "Website Development",
    tagline: "Next.js, MERN & Business Sites",
    description:
      "Fast, mobile-responsive websites, landing pages, and custom web applications built for conversions and speed.",
    startingPriceInr: 15000,
    highlights: [
      "Custom UI/UX & Responsive Design",
      "Next.js / React / MERN Stack",
      "Payment Gateway & Form Integrations",
    ],
  },
  {
    id: "app",
    title: "App Development",
    tagline: "Android, iOS & Cross-Platform",
    description:
      "End-to-end mobile applications with clean APIs, authentication, push notifications, and Play Store / App Store readiness.",
    startingPriceInr: 25000,
    highlights: [
      "React Native / Flutter / Native Builds",
      "Scalable Node.js & MongoDB Backends",
      "Razorpay In-App Checkout Support",
    ],
  },
  {
    id: "seo",
    title: "SEO & Search Growth",
    tagline: "Technical, On-Page & Local SEO",
    description:
      "Rank higher on Google with Core Web Vitals optimization, schema markup, keyword strategy, and monthly reporting.",
    startingPriceInr: 8000,
    highlights: [
      "Technical Audit & Speed Optimization",
      "Keyword & Competitor Research",
      "Google Business & Local Ranking",
    ],
  },
  {
    id: "hosting-domain",
    title: "Hosting & Domain",
    tagline: "Cloud Hosting, Domains & SSL",
    description:
      "Reliable domain registration, DNS management, SSL certificates, and managed cloud server deployment with backups.",
    startingPriceInr: 4500,
    highlights: [
      ".com / .in Domain Setup & DNS",
      "Managed Cloud VPS & SSL Security",
      "Automated Daily Backups & Uptime",
    ],
  },
  {
    id: "maintenance",
    title: "Maintenance & Support",
    tagline: "Ongoing Updates & Security",
    description:
      "Keep your website or mobile app up to date with bug fixes, feature enhancements, security patches, and priority support.",
    startingPriceInr: 5000,
    highlights: [
      "Priority Bug Fixes & Updates",
      "Performance & Server Monitoring",
      "Monthly Backup & Health Reports",
    ],
  },
];

export const PAYMENT_STAGES: { value: PaymentType; label: string }[] = [
  { value: "advance", label: "Project Advance (Kickoff)" },
  { value: "milestone", label: "Milestone Payment" },
  { value: "final", label: "Final Delivery Payment" },
  { value: "retainer", label: "Monthly Retainer (SEO / Hosting)" },
  { value: "invoice", label: "Custom Invoice Settlement" },
];

export const QUICK_AMOUNTS_INR = [4500, 8000, 15000, 25000, 50000];

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getServiceLabel(id: ServiceCategory): string {
  if (id === "custom") return "Custom Agency Service";
  const found = AGENCY_SERVICES.find((s) => s.id === id);
  return found ? found.title : id;
}
