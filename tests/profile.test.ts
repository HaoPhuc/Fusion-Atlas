import { test } from "node:test";
import assert from "node:assert/strict";
import { concepts } from "../lib/matching";
import { outreachFor } from "../lib/outreach";
import { permitNote } from "../lib/permit";
import { defaultRegion, regionSchema, DESTINATION_SLOTS } from "../lib/regions";
import type { Recommendation } from "../lib/matching";

test("AI and ML vocabulary maps to stable concepts", () => {
  const terms = concepts(
    "Physics-informed neural networks (PINN) and reinforcement learning for plasma control",
  );
  assert.ok(terms.includes("physicsinformed"));
  assert.ok(terms.includes("reinforcementlearning"));
  assert.ok(terms.includes("control"));
  assert.ok(
    concepts("deep learning for turbulence").includes("machinelearning"),
  );
  // The PINN alias must win over the generic machine-learning alias.
  assert.equal(
    concepts("physics-informed machine learning")[0],
    "physicsinformed",
  );
  assert.ok(concepts("surrogate model").includes("surrogate"));
  assert.ok(concepts("robotics and digital twins").includes("robotics"));
  assert.ok(concepts("AI for fusion").includes("machinelearning"));
});

test("region accepts eight destinations and still reads five-destination sessions", () => {
  assert.equal(DESTINATION_SLOTS, 8);
  assert.ok(regionSchema.safeParse(defaultRegion).success);
  const five = {
    ...defaultRegion,
    destinations: ["DE", "FR", "CH", "IT", "ES"],
  };
  assert.ok(regionSchema.safeParse(five).success);
  const nine = {
    ...defaultRegion,
    destinations: ["DE", "FR", "CH", "IT", "ES", "GB", "US", "CA", "JP"],
  };
  assert.equal(regionSchema.safeParse(nine).success, false);
  const duplicate = {
    ...defaultRegion,
    destinations: ["DE", "FR", "CH", "IT", "ES", "GB", "US", "DE"],
  };
  assert.equal(regionSchema.safeParse(duplicate).success, false);
});

test("permit notes answer the Dutch student permit situation per country", () => {
  const de = permitNote("DE", "nl-student-permit");
  assert.ok(de.short.toLowerCase().includes("visa"));
  assert.ok(de.detail.includes("Dutch study permit"));
  const gb = permitNote("GB", "nl-student-permit");
  assert.ok(gb.detail.includes("Dutch permit"));
  const home = permitNote("NL", "nl-student-permit");
  assert.ok(home.detail.includes("learning agreement"));
  const eu = permitNote("NL", "eu-eea");
  assert.ok(eu.short.toLowerCase().includes("no work permit"));
  const unknown = permitNote(undefined, "nl-student-permit");
  assert.ok(unknown.detail.length > 20);
});

test("outreach drafts stay honest about the student's level and mention residency", () => {
  const person: Recommendation["person"] = {
    key: "k",
    name: "Dr Jane Patel",
    institutions: [{ id: "I1", name: "Fusion Lab", country: "DE" }],
    works: [
      {
        id: "W",
        year: 2025,
        type: "article",
        title: "Physics-informed surrogate models for divertor heat loads",
        abstract: "",
        url: "https://example.edu/w",
        authors: [],
        sources: ["test"],
        queries: [],
        citedBy: 0,
        references: [],
        discovered: "query",
        retrievedAt: "2025-01-01",
      },
    ],
    score: 0,
    matched: [],
    identity: "k",
    corresponding: false,
  };
  const c: Recommendation = {
    person,
    rank: 1,
    fit: "Strong",
    reasons: [],
    gaps: ["Confirm timing: flexible. Favourite band: test."],
    matched: ["physicsinformed"],
    works: person.works,
    groupKey: "I1",
    groupName: "Fusion Lab · Example University",
    groupNote: "",
    lane: "contact",
    action: "",
    hidden: false,
  };
  const o = outreachFor(c, {
    degree: "BSc Applied Physics",
    year: "Second year",
    skills: "Python, machine learning basics",
    residency: "nl-student-permit",
  });
  assert.ok(o.draft.includes("Second year BSc Applied Physics student"));
  assert.ok(o.draft.includes("honest about my level"));
  assert.ok(o.draft.includes("Dutch study residence permit"));
  assert.ok(o.draft.includes("divertor heat loads"));
  assert.ok(o.subject.length > 10);
  assert.ok(o.questions.some((q) => q.toLowerCase().includes("undergraduate")));
  const eu = outreachFor(c, {
    degree: "BSc Applied Physics",
    year: "Second year",
    skills: "Python",
    residency: "eu-eea",
  });
  assert.ok(!eu.draft.includes("residence permit"));
});
