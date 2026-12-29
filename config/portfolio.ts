export type PortfolioCategory =
  | "Event Flyer"
  | "Church Graphics"
  | "Brand Identity";

export type PortfolioItem = {
  id: string;
  title: string;
  category: PortfolioCategory;
  summary: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  fit?: "cover" | "contain";
};

export const portfolioFilters = [
  "All",
  "Event Flyer",
  "Church Graphics",
  "Brand Identity",
] as const;

export type PortfolioFilter = (typeof portfolioFilters)[number];

/**
 * Illustrative sample concepts used as placeholder portfolio proof until real
 * client work is supplied. Do not present these as real client projects.
 */
export const portfolioItems: PortfolioItem[] = [
  {
    id: "sermon-series",
    title: "Rooted — Sermon Series",
    category: "Church Graphics",
    summary: "Editorial poster system for a teaching series.",
    image: "/portfolio/sermon-series.svg",
    width: 900,
    height: 1200,
    alt: "Sample concept poster for a sermon series titled Rooted, in charcoal and mustard gold.",
  },
  {
    id: "event-flyer",
    title: "Night Market — Event Flyer",
    category: "Event Flyer",
    summary: "Bold typographic flyer for a weekend market.",
    image: "/portfolio/event-flyer.svg",
    width: 900,
    height: 1200,
    alt: "Sample concept event flyer titled Night Market in mustard gold, charcoal and off-white.",
  },
  {
    id: "brand-identity",
    title: "Kopano — Brand Identity",
    category: "Brand Identity",
    summary: "Stationery suite built around a geometric monogram.",
    image: "/portfolio/brand-identity.svg",
    width: 1200,
    height: 900,
    fit: "contain",
    alt: "Sample brand identity mockup showing business cards and letterhead for Kopano.",
  },
  {
    id: "social-posts",
    title: "Kopano Coffee — Social Posts",
    category: "Brand Identity",
    summary: "A cohesive set of social media post templates.",
    image: "/portfolio/social-posts.svg",
    width: 900,
    height: 1200,
    alt: "Sample social media post designs for a fictional coffee brand in charcoal and gold.",
  },
  {
    id: "product-branding",
    title: "Lerato — Packaging & Labels",
    category: "Brand Identity",
    summary: "Label system and packaging for a natural skincare line.",
    image: "/portfolio/product-branding.svg",
    width: 1200,
    height: 900,
    fit: "contain",
    alt: "Sample packaging mockup for a fictional skincare brand named Lerato.",
  },
  {
    id: "youth-poster",
    title: "Unlocked — Youth Night",
    category: "Event Flyer",
    summary: "High-energy typographic poster for a youth event.",
    image: "/portfolio/youth-poster.svg",
    width: 900,
    height: 1200,
    alt: "Sample event poster titled Unlocked Youth Night in gold on a charcoal background.",
  },
];
