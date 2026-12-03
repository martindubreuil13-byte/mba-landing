import { Brain, DraftingCompass, Fingerprint, LibraryBig, type LucideIcon } from "lucide-react";

/**
 * The public navigation, in one place. To add a destination, add a link; to add a category (Academy, in a later phase), add an entry.
 * A category with a single link is shown as a direct link; from two links on it opens a submenu. List only destinations that exist.
 */
export type NavLink = { href: string; label: string };

export type NavCategory = {
  id: string;
  label: string;
  Icon: LucideIcon;
  /** Pages at or under these paths highlight the category. A page linked by its exact path belongs to the category that links it. */
  sections: string[];
  links: NavLink[];
  /** The category's name is itself the link in every form of the menu, including the one served before or without JavaScript. */
  direct?: boolean;
};

export const NAV_CATEGORIES: NavCategory[] = [
  {
    id: "architecture",
    label: "ARCHITECTURE",
    Icon: DraftingCompass,
    sections: ["/work", "/cases"],
    links: [
      { href: "/answers/what-is-business-architecture", label: "Business Architecture" },
      // Transitional: revisit in the Business Architecture phase.
      { href: "/work#why-heading", label: "My Approach" },
      { href: "/work", label: "Work With Me" },
      { href: "/cases", label: "Case Studies" },
    ],
  },
  {
    id: "knowledge",
    label: "KNOWLEDGE",
    Icon: Brain,
    sections: ["/knowledge", "/answers", "/thinking"],
    // One link on purpose: the Knowledge Hub is the way to Questions & Answers, Thinking and Pick My Brain.
    links: [{ href: "/knowledge", label: "Knowledge Hub" }],
    direct: true,
  },
  {
    id: "library",
    label: "LIBRARY",
    Icon: LibraryBig,
    sections: ["/publications", "/resources"],
    links: [
      // Transitional label: revisit in the Library phase.
      { href: "/publications", label: "Books & Publications" },
      { href: "/resources", label: "Free Resources & Tools" },
    ],
  },
  {
    id: "about",
    label: "ABOUT",
    Icon: Fingerprint,
    sections: ["/martin"],
    links: [{ href: "/martin", label: "My Story" }],
  },
];

export const NAV_CTA = { href: "/lets-talk", label: "LET'S TALK" };

const within = (pathname: string, section: string) => pathname === section || pathname.startsWith(`${section}/`);

export function activeCategory(pathname: string): NavCategory | undefined {
  return (
    NAV_CATEGORIES.find((category) => category.links.some((link) => link.href === pathname)) ??
    NAV_CATEGORIES.find((category) => category.sections.some((section) => within(pathname, section)))
  );
}

/**
 * The name shown beside the logo on small screens: the current category, if the page belongs to one.
 * Business Re-Architecture is a distinct enterprise proposition, deliberately outside the primary navigation (it is linked from the footer);
 * its page keeps its own name here.
 */
export function sectionLabel(pathname: string): string | undefined {
  if (within(pathname, "/business-rearchitecture")) return "RE-ARCHITECTURE";
  return activeCategory(pathname)?.label;
}
