import type { Service, ServicesSection } from "../schema/content";
// Images: home.md Data, art-direction.md svc-* (media-work/process-services.mjs, spec 0002).
export const services = [
  {
    title: "Band Performance",
    description:
      "Live singers and musicians, from intimate sets to full show bands matched to your event.",
    image: { src: "/media/home/svc-band-1120.jpg", alt: "Singer and band on a hotel ballroom stage" },
  },
  {
    title: "Dance Shows",
    description:
      "Customize choreography with spectacular props and costume based on the event theme.",
    image: { src: "/media/home/svc-dance-1120.jpg", alt: "Dancers in orange winged costumes under stage lights" },
  },
  {
    title: "Modelling & Ushers",
    description:
      "Professional models and ushers to greet, host, and elevate the guest experience.",
    image: { src: "/media/home/svc-models-1120.jpg", alt: "Models in period costume in a shopping mall" },
  },
  {
    title: "Sound & Lighting",
    description:
      "Sound-system and lighting support to complete the production when you need it.",
    image: { src: "/media/home/svc-sound-1120.jpg", alt: "Full stage lit by an LED wall" },
  },
] as const satisfies readonly Service[];

export const servicesSection = {
  eyebrow: "What We Do",
  // The line break is the board's ("Full productions, / or a single element."); headings honour it.
  heading: "Full productions,\nor a single element.",
  closing: "Book a single element or a full production. We scope each show to the event.",
} as const satisfies ServicesSection;
