import type { ItemRecord } from "@/lib/investigation/types";

/** Public case file. Private ownership answers live only in the server grader. */
export const BOTTLE_CASE_ID = "inv_bottle_blue";
export const BOTTLE_CASE_CODE = "bottle";
export const BOTTLE_CANDIDATE_A = "cand_a_cafeteria";

export const BOTTLE_QUESTIONS = [
  {
    id: "lid_mark",
    prompt: "Which side of the lid has the dent — left or right?",
  },
  {
    id: "sticker_code",
    prompt: "What course code is printed on the sticker hidden under the base?",
  },
] as const;

const illustrated = (src: string, alt: string, caption: string) => ({
  src,
  alt,
  caption,
});

export const bottleLost: ItemRecord = {
  id: "lost_bottle_blue",
  title: "The Missing Blue Water Bottle",
  description:
    "Matte blue insulated stainless water bottle last seen on the Student Center cafeteria window ledge during morning lectures.",
  categorySlug: "bottles",
  categoryLabel: "Bottles & flasks",
  color: "blue",
  brand: "Owala",
  distinctiveFeatures: "Matte insulated stainless body",
  locationText: "Student Center cafeteria window seats",
  at: "2026-12-08T09:20:00.000Z",
  photo: illustrated(
    "/evidence/lost-bottle.svg",
    "Illustrated sample of a blue insulated water bottle",
    "Illustrated sample evidence — not a live camera capture."
  ),
  attributes: [
    { label: "Form", value: "Insulated stainless" },
    { label: "Finish", value: "Matte" },
    { label: "Colour", value: "Blue" },
    { label: "Brand", value: "Owala" },
  ],
};

export const bottleCandidates: ItemRecord[] = [
  {
    id: BOTTLE_CANDIDATE_A,
    title: "Candidate A — blue insulated bottle",
    description:
      "Matte blue insulated stainless water bottle sitting on the Student Center cafeteria window ledge.",
    categorySlug: "bottles",
    categoryLabel: "Bottles & flasks",
    color: "blue",
    brand: "Owala",
    distinctiveFeatures: "Matte insulated stainless body",
    locationText: "Student Center cafeteria window ledge",
    at: "2026-12-08T11:05:00.000Z",
    storageLocation: "Student Center security desk",
    photo: illustrated(
      "/evidence/candidate-a.svg",
      "Illustrated blue insulated bottle found in the cafeteria",
      "Illustrated sample of the cafeteria find."
    ),
    attributes: [
      { label: "Form", value: "Insulated stainless" },
      { label: "Finish", value: "Matte" },
      { label: "Colour", value: "Blue" },
      { label: "Holding desk", value: "Student Center security desk" },
    ],
  },
  {
    id: "cand_b_library",
    title: "Candidate B — black tumbler",
    description:
      "Black metal tumbler with a rubber grip found beside the Central Library north entrance.",
    categorySlug: "bottles",
    categoryLabel: "Bottles & flasks",
    color: "black",
    brand: null,
    distinctiveFeatures: "Rubber grip",
    locationText: "Central Library north entrance",
    at: "2026-12-08T15:40:00.000Z",
    storageLocation: "Library lost-and-found shelf",
    photo: illustrated(
      "/evidence/candidate-b.svg",
      "Illustrated black tumbler found near the library",
      "Illustrated sample of the library find."
    ),
    attributes: [
      { label: "Form", value: "Metal tumbler" },
      { label: "Colour", value: "Black" },
      { label: "Brand", value: "Unknown" },
      { label: "Holding desk", value: "Library lost-and-found shelf" },
    ],
  },
  {
    id: "cand_c_auditorium",
    title: "Candidate C — blue plastic bottle",
    description:
      "Thin blue plastic sports bottle turned in at the Main Auditorium lobby bin.",
    categorySlug: "bottles",
    categoryLabel: "Bottles & flasks",
    color: "blue",
    brand: "Generic",
    distinctiveFeatures: "Thin plastic walls",
    locationText: "Main Auditorium lobby bin",
    at: "2026-12-06T19:00:00.000Z",
    storageLocation: "Auditorium usher desk",
    photo: illustrated(
      "/evidence/candidate-c.svg",
      "Illustrated blue plastic bottle from the auditorium",
      "Illustrated sample of the auditorium find."
    ),
    attributes: [
      { label: "Form", value: "Thin plastic" },
      { label: "Colour", value: "Blue" },
      { label: "Brand", value: "Generic" },
      { label: "Holding desk", value: "Auditorium usher desk" },
    ],
  },
];
