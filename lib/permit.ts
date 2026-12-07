// Work-authorization guidance shown alongside results. It states what to
// confirm, not legal advice: rules change and each case depends on the
// placement's length, pay and whether it is a mandatory part of the degree.
export type Residency = "eu-eea" | "nl-student-permit" | "other";

export const residencyLabels: Record<Residency, string> = {
  "eu-eea": "EU/EEA citizen — no work permit needed in the EU/EEA",
  "nl-student-permit": "Non-EU student with a Dutch study residence permit",
  other:
    "Other residency situation — confirm with the host and your international office",
};

type Note = { short: string; detail: string };

// Per-country notes for the default case: a non-EU student residing in the
// Netherlands on a study permit, looking for an undergraduate placement.
const notesForNlStudent: Record<string, Note> = {
  NL: {
    short: "Straightforward: ask about a learning agreement and payment",
    detail:
      "A placement that is part of your TU/e programme usually needs no separate work permit, but agree a learning agreement with your exam committee. Paid work outside that counts toward the permitted hours for study-permit holders. Confirm both with the group and the TU/e international office.",
  },
  DE: {
    short: "Ask: does this placement need a German visa or permit?",
    detail:
      "Your Dutch study permit does not cover Germany. Short placements and placements that are a mandatory part of your degree are often treated differently from longer or paid ones, but you need the right visa or residence title before starting. Ask the group for an invitation or internship agreement, then check the German mission in the Netherlands and the TU/e international office.",
  },
  FR: {
    short: "Ask for a convention de stage and check visa needs",
    detail:
      "French internships normally run on a convention de stage signed by the host, you and TU/e. Whether you additionally need a visa depends on length, pay and your situation; your Dutch permit does not transfer. Ask the group early — the agreement takes weeks to arrange.",
  },
  CH: {
    short: "Switzerland has separate rules and limited internship quotas",
    detail:
      "Switzerland is outside the EU: you need authorisation, and internships for non-EU nationals go through quota-limited trainee routes. Ask the group whether they can host a student in your situation and start any paperwork many months ahead.",
  },
  IT: {
    short: "Ask about a internship agreement (convenzione) and visa needs",
    detail:
      "Italian hosts usually arrange a convenzione di tirocinio with the sending university. Confirm whether the placement length triggers a visa for you; your Dutch permit does not cover Italy. The TU/e international office can advise.",
  },
  ES: {
    short: "Ask about a internship agreement (convenio) and visa needs",
    detail:
      "Spanish placements usually run on a convenio de cooperación educativo between the host and TU/e. Check with the group and the TU/e international office whether you also need a visa for your planned length; your Dutch permit does not cover Spain.",
  },
  GB: {
    short: "The UK needs its own visa; ask what the host can sponsor",
    detail:
      "Your Dutch permit does not cover the UK. Short academic visits and internships fall under different UK immigration routes, some of which need sponsorship the host may not hold. Ask the group what route previous international students used, and check gov.uk before applying.",
  },
  US: {
    short: "US research stays usually need a J-1 visa with a sponsor",
    detail:
      "Ask the group whether they host international undergraduates through a J-1 internship programme and who covers the sponsorship cost and timing; university labs often have an international office that runs this. Start several months ahead.",
  },
  CA: {
    short: "Canada separates study, work and research visits",
    detail:
      "Ask whether the placement counts as work (needs a co-op work permit) or a research visit under visitor rules. The host's international office and the TU/e international office can confirm the right route before you commit.",
  },
};

const notesForEu: Record<string, Note> = {
  NL: {
    short: "EU/EEA citizens need no work permit in the Netherlands",
    detail:
      "Confirm only the placement agreement and payment arrangements with the group.",
  },
  CH: {
    short: "Switzerland applies quotas to EU/EEA internships",
    detail:
      "EU/EEA students can use the Swiss trainee route, but places are limited per year. Ask the group early and check the Swiss embassy's trainee programme for Dutch residents.",
  },
  GB: {
    short: "The UK needs its own visa after Brexit",
    detail:
      "Ask the group what route previous EU students used; short academic visits and internships fall under different UK routes, some needing sponsorship. Check gov.uk before applying.",
  },
  US: {
    short: "US research stays usually need a J-1 visa with a sponsor",
    detail:
      "Ask the group whether they host international undergraduates through a J-1 internship programme and who covers the sponsorship cost and timing. Start several months ahead.",
  },
  CA: {
    short: "Canada separates study, work and research visits",
    detail:
      "Ask whether the placement counts as work (needs a co-op work permit) or a research visit under visitor rules.",
  },
};

const general: Note = {
  short: "Confirm your work-authorization route with the host",
  detail:
    "Ask the group what visa or permit route previous international students used, and check with the TU/e international office before committing.",
};

export function permitNote(
  country: string | undefined,
  residency: Residency,
): Note {
  if (residency === "eu-eea") {
    return (
      (country && notesForEu[country]) || {
        short: "EU/EEA citizens need no work permit inside the EU/EEA",
        detail:
          country === "CH" ||
          country === "GB" ||
          country === "US" ||
          country === "CA"
            ? "This country is outside the EU/EEA: confirm the visa or permit route with the host."
            : "Confirm only the placement agreement and payment arrangements with the group.",
      }
    );
  }
  if (residency === "nl-student-permit")
    return (country && notesForNlStudent[country]) || general;
  return general;
}
