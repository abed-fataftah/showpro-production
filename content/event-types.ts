import type { EventType, EventTypesSection } from "../schema/content";
// Exactly four (CR-007 / D-13), enforced by the schema.
// Titles are the slightly shortened forms from home.md (owner to OK), and the region notes are the
// board's sample cities (home.md: placeholder until the owner confirms them). Both stay `drafted`,
// so a production build is blocked until the owner approves them; remove a key once approved.
// The schema still requires a description per type; the Home rows show titles only.
export const eventTypes = [
  {
    title: "Hotel & resort private events",
    description: "Hotel & resort private events.",
    region: "Macau · Malaysia",
    image: { src: "/media/portfolio/photo42-lg.jpg" },
    drafted: ["title", "region"],
  },
  {
    title: "Casino premium-membership events",
    description: "Casino premium-membership private events.",
    region: "Macau",
    image: { src: "/media/portfolio/photo24-lg.jpg" },
    drafted: ["title", "region"],
  },
  {
    title: "Corporate events",
    description: "Corporate events.",
    region: "Across the region",
    image: { src: "/media/portfolio/photo04-lg.jpg" },
    drafted: ["region"],
  },
  {
    title: "Mall festival & parade shows",
    description: "Mall festival & parade dance shows.",
    region: "Malaysia · Singapore",
    image: { src: "/media/portfolio/photo36-lg.jpg" },
    drafted: ["title", "region"],
  },
] as const satisfies readonly EventType[];

export const eventTypesSection = {
  eyebrow: "Types of Events",
  intro: "We work with professional event teams:",
} as const satisfies EventTypesSection;
