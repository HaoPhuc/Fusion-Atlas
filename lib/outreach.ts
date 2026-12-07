import type { Recommendation } from "./matching";
import { permitNote, type Residency } from "./permit";

// Outreach drafts and checklists generated from the evidence on a card.
// The app never sends anything and does not generate email addresses:
// the draft is a starting point the student edits and sends themselves.

const clean = (s: string) => s.trim().replace(/\s+/g, " ");

export type Outreach = {
  subject: string;
  draft: string;
  questions: string[];
};

export function outreachFor(
  c: Recommendation,
  profile: {
    degree: string;
    year: string;
    skills: string;
    residency: Residency;
  },
): Outreach {
  const person = c.person.name;
  const topic =
    c.matched[0] ||
    (c.works[0]?.title.split(/[:.–—-]/)[0] ?? "your group's work");
  const work = c.works[0]?.title;
  const institution = c.groupName.split(" · ").at(-1) || c.groupName;
  const eligible = c.lane !== "explore";
  const questions = [
    "Do you host undergraduate students for a research placement, and under what conditions?",
    ...c.gaps
      .filter((g) => /timing|funding|eligibility|undergraduate/i.test(g))
      .map((g) => clean(g).replace(/\.$/, "") + "?"),
    "Who would supervise the project day to day, and who signs off on it?",
  ].slice(0, 4);

  const lines = [
    `Dear ${person},`,
    "",
    `I am a ${clean(profile.year || "undergraduate")} ${clean(profile.degree)} student at Eindhoven University of Technology, and I am looking for a research placement where I can contribute while learning.`,
    work
      ? `Your work on "${clean(work).slice(0, 120)}" matches what I want to learn about: ${clean(topic)}.`
      : `Your group's work on ${clean(topic)} matches what I want to learn about.`,
    profile.skills
      ? `What I bring now: ${clean(profile.skills).toLowerCase()}. I am honest about my level — machine learning for me is coursework, competitions and small projects, not published research. I learn fast and work to a schedule.`
      : "I am honest about my level: I am early in my degree and keen to learn under supervision.",
    "My availability is flexible; I would like to hear what a suitable project could look like for a student at my stage.",
    eligible
      ? "If you host students, could you point me to the right next step or the person who arranges placements?"
      : "Would it be possible to ask you briefly who in the group arranges student projects?",
    "",
    "Kind regards,",
    "Phuc Huynh",
    `BSc Applied Physics, TU/e`,
  ];
  if (profile.residency !== "eu-eea") {
    const n = permitNote(institutionCountry(c), profile.residency);
    lines.splice(
      5,
      0,
      `On practicalities: I hold a Dutch study residence permit, so I will check the work-authorization route for ${institution ? institution + " " : ""}before any placement — happy to provide whatever paperwork helps (${n.short.toLowerCase()}).`,
    );
  }
  return {
    subject: `Undergraduate research placement — ${clean(topic)} (${clean(profile.degree)})`,
    draft: lines.join("\n"),
    questions,
  };
}

function institutionCountry(c: Recommendation): string | undefined {
  return c.person.institutions.find((i) => i.country)?.country || undefined;
}
