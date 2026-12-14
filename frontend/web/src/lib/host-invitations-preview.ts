import type { HostInvitation } from "./host-invitations";

// PT-010 Figma examples, in most recently updated order.
export const previewLimit = 5;
export const previewInvitations: readonly HostInvitation[] = [
  {
    id: "wedding",
    title: { en: "Sovannara & Mealdey", km: "សុវណ្ណារ៉ា និង មាលតី" },
    event: "wedding",
    date: "2027-03-12",
    status: "published",
    views: 1284,
    accepted: 86,
    wishes: 35,
  },
  {
    id: "birthday",
    title: { en: "Sophea’s birthday", km: "ខួបកំណើត សុភា" },
    event: "birthday",
    date: "2027-04-24",
    status: "draft",
    views: 0,
    accepted: 0,
    wishes: 0,
  },
  {
    id: "blessing",
    title: { en: "Chan family blessing", km: "ពិធីសូត្រមន្ត គ្រួសារចាន់" },
    event: "blessing",
    date: "2026-11-08",
    status: "unpublished",
    views: 326,
    accepted: 24,
    wishes: 7,
  },
];
