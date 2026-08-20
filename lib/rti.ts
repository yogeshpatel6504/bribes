import { formatDateInput } from "./format";
import { CENTRAL_DEPTS } from "./reference";

/* Right to Information Act, 2005. Everything here is drafting help — the
   application is made by the citizen, in their own name, to the public
   authority. This site never files anything on anyone's behalf. */

export type RtiRoute = {
  scope: "central" | "state";
  addressee: string;
  /** Where the application physically or electronically goes. */
  channels: string[];
  fee: string;
  /** label is what the reader picks; phrase is how it reads inside the application. */
  feeModes: { label: string; phrase: string }[];
};

export function rtiRoute(dept: string, state: string): RtiRoute {
  if (CENTRAL_DEPTS.includes(dept)) {
    return {
      scope: "central",
      addressee: "The Central Public Information Officer (CPIO)",
      channels: [
        "Online at rtionline.gov.in, which covers central ministries and departments. The fee is paid on the portal and you get an acknowledgement number immediately.",
        "By post to the CPIO of that office. Send it by registered post or speed post and keep the receipt — the 30 days run from the date the office receives it.",
      ],
      fee: "₹10 under the RTI Rules, 2012.",
      feeModes: [
        { label: "Online, through rtionline.gov.in", phrase: "paid online through rtionline.gov.in" },
        {
          label: "Indian Postal Order (IPO), drawn in favour of the Accounts Officer",
          phrase: "Indian Postal Order, enclosed with this application",
        },
        { label: "Demand draft or banker's cheque", phrase: "demand draft, enclosed with this application" },
        { label: "Cash at the counter, against a receipt", phrase: "cash paid at the counter" },
      ],
    };
  }

  return {
    scope: "state",
    addressee: "The Public Information Officer (PIO)",
    channels: [
      "At the office itself, handed over at the counter. Insist on a stamped acknowledgement with the date on your own copy.",
      "By registered post or speed post to the PIO of that office. Keep the receipt — the 30 days run from the date of receipt, not the date you posted it.",
      `Through your state's online RTI portal, if it has one. Several states run their own; check the ${state || "state"} government website, as rtionline.gov.in covers central bodies only.`,
      "Through any Assistant Public Information Officer, who must forward it. Filing this way adds five days to the deadline.",
    ],
    fee: "Set by your own state's RTI rules — commonly ₹10, and ₹20 or ₹50 in some states. Confirm before you pay.",
    feeModes: [
      { label: "Court fee stamp, where the state rules allow it", phrase: "court fee stamp affixed to this application" },
      { label: "Indian Postal Order (IPO)", phrase: "Indian Postal Order, enclosed with this application" },
      { label: "Demand draft or banker's cheque", phrase: "demand draft, enclosed with this application" },
      { label: "Cash at the counter, against a receipt", phrase: "cash paid at the counter" },
    ],
  };
}

export type RtiContext = {
  service: string;
  office: string;
  applicationRef: string;
  applicationDate: string;
  amount: string;
};

const blank = (value: string, placeholder = "____________") => (value.trim() ? value.trim() : placeholder);

export type QuestionTemplate = {
  id: string;
  label: string;
  /** Grouped so the reader picks the handful that fit, not all of them. */
  group: "status" | "delay" | "money" | "pattern";
  text: (c: RtiContext) => string;
};

/* An RTI gives access to information held in records. It is not a question box:
   a request phrased as "why did you not do your job" can be refused, while the
   same request phrased as "the file notings and the dates" cannot. Every
   template below asks for a record or a fact on a record. */
export const QUESTION_TEMPLATES: QuestionTemplate[] = [
  {
    id: "status",
    group: "status",
    label: "Current status of my application",
    text: (c) =>
      `The present status of my application for ${blank(c.service, "the service applied for")}, bearing number ${blank(
        c.applicationRef,
      )} dated ${blank(formatDateInput(c.applicationDate))}, submitted at ${blank(c.office, "the said office")}.`,
  },
  {
    id: "received",
    group: "status",
    label: "Date it was received and the due date",
    text: (c) =>
      `The date on which the said application was received in ${blank(
        c.office,
        "the said office",
      )}, and the date by which it was required to be disposed of under the rules, standing orders or citizen's charter applicable to it.`,
  },
  {
    id: "holder",
    group: "status",
    label: "Which post the file sits with",
    text: () =>
      `The designation and post of the official with whom the said file is presently pending, and the designations of all posts through which it has passed, with the dates of receipt and despatch at each.`,
  },
  {
    id: "notings",
    group: "status",
    label: "Certified copies of the file notings",
    text: () =>
      `Certified copies of the complete file notings, order sheet and movement register entries relating to the said application.`,
  },
  {
    id: "reasons",
    group: "delay",
    label: "Reasons recorded for the delay",
    text: () =>
      `The reasons recorded on the file for the said application not having been disposed of within the prescribed period, together with certified copies of any note, letter or order recording those reasons.`,
  },
  {
    id: "action",
    group: "delay",
    label: "Action taken, with dates",
    text: () =>
      `A datewise account of the action taken on the said application from the date of its receipt to the date of reply to this request, as it appears on the record.`,
  },
  {
    id: "timelimit",
    group: "delay",
    label: "Prescribed time limit and the responsible post",
    text: (c) =>
      `The time limit prescribed for providing ${blank(
        c.service,
        "the said service",
      )}, the rule, notification or citizen's charter that fixes it, and the designation of the post responsible for providing it within that limit.`,
  },
  {
    id: "accountable",
    group: "delay",
    label: "Consequences of missing the limit",
    text: () =>
      `Certified copies of the provisions that state what action lies against the responsible post where the prescribed time limit is not met, and details of any such action taken in this case.`,
  },
  {
    id: "prescribedfee",
    group: "money",
    label: "The lawful fee for this service",
    text: (c) =>
      `The total fee, charge or levy prescribed by rule or notification for ${blank(
        c.service,
        "the said service",
      )}, itemised, together with a certified copy of the rule or notification that prescribes it.`,
  },
  {
    id: "extrafee",
    group: "money",
    label: "Whether any further amount is payable",
    text: (c) =>
      `Whether any amount beyond the prescribed fee${
        c.amount.trim() ? `, and in particular a sum of ₹${c.amount.trim()},` : ""
      } is payable by an applicant for ${blank(
        c.service,
        "the said service",
      )}, and if so the rule, notification or order under which it is payable and the head of account to which it is credited.`,
  },
  {
    id: "receipt",
    group: "money",
    label: "What receipt is issued for a payment",
    text: () =>
      `The form of receipt that this office is required to issue for any amount collected from an applicant, and a certified copy of the instruction prescribing it.`,
  },
  {
    id: "counts",
    group: "pattern",
    label: "How many applications, how many cleared",
    text: (c) =>
      `The number of applications for ${blank(
        c.service,
        "the said service",
      )} received at ${blank(c.office, "this office")} in the last twelve months, the number disposed of within the prescribed time limit, and the number pending beyond it.`,
  },
  {
    id: "charter",
    group: "pattern",
    label: "Copy of the citizen's charter",
    text: () =>
      `A certified copy of the citizen's charter of this office as it stands on the date of this application.`,
  },
  {
    id: "grievance",
    group: "pattern",
    label: "How complaints against this office are dealt with",
    text: () =>
      `The number of complaints received at this office in the last twelve months alleging that money beyond the prescribed fee was demanded, the manner in which each was disposed of, and the designation of the post to which such a complaint is to be addressed.`,
  },
];

export const GROUP_LABELS: Record<QuestionTemplate["group"], string> = {
  status: "Where is my file",
  delay: "Why is it late",
  money: "What is the lawful fee",
  pattern: "How this office performs",
};

export type DraftInput = {
  authority: string;
  officeAddress: string;
  addressee: string;
  questions: string[];
  periodFrom: string;
  periodTo: string;
  background: string;
  bpl: boolean;
  feeMode: string;
  feeAmount: string;
  applicantName: string;
  applicantAddress: string;
  applicantContact: string;
  place: string;
};

/** Builds the application text. Runs in the browser; the result is never stored or sent. */
export function composeApplication(input: DraftInput): string {
  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const lines: string[] = [];

  lines.push("To,");
  lines.push(input.addressee);
  lines.push(blank(input.authority, "[Name of the public authority]"));
  (input.officeAddress.trim() ? input.officeAddress.trim().split("\n") : ["[Office address]"]).forEach((l) =>
    lines.push(l),
  );
  lines.push("");
  lines.push("Subject: Application under the Right to Information Act, 2005");
  lines.push("");
  lines.push("Sir / Madam,");
  lines.push("");
  lines.push(
    "Under section 6 of the Right to Information Act, 2005, I request the following information held by your public authority:",
  );
  lines.push("");

  const questions = input.questions.length ? input.questions : ["[Write what you want, one item per number]"];
  questions.forEach((q, i) => {
    lines.push(`${i + 1}. ${q}`);
    lines.push("");
  });

  if (input.periodFrom.trim() || input.periodTo.trim()) {
    lines.push(
      `The information sought relates to the period from ${blank(formatDateInput(input.periodFrom))} to ${blank(
        formatDateInput(input.periodTo),
      )}.`,
    );
    lines.push("");
  }

  if (input.background.trim()) {
    lines.push("By way of context, and not as a reason for this request:");
    lines.push(input.background.trim());
    lines.push("");
  }

  if (input.bpl) {
    lines.push(
      "I belong to the Below Poverty Line category and am exempt from the application fee under section 7(5) of the Act. A copy of my BPL card is enclosed.",
    );
  } else {
    lines.push(
      `The prescribed application fee of ${blank(input.feeAmount, "₹10")} has been paid by ${blank(
        input.feeMode,
        "[mode of payment]",
      )}.`,
    );
  }
  lines.push("");

  lines.push(
    "I request that the information be furnished within thirty days as required by section 7(1). Where any part of this request concerns information held by another public authority, please transfer that part under section 6(3) and inform me of the transfer.",
  );
  lines.push("");
  lines.push(
    "Where any part of this request is refused, please state the reasons, the provision of the Act relied on, and the name and designation of the First Appellate Authority to whom an appeal lies under section 19, together with the period within which it must be filed.",
  );
  lines.push("");
  lines.push("Yours faithfully,");
  lines.push("");
  lines.push("");
  lines.push(blank(input.applicantName, "[Your name]"));
  (input.applicantAddress.trim() ? input.applicantAddress.trim().split("\n") : ["[Your postal address]"]).forEach((l) =>
    lines.push(l),
  );
  if (input.applicantContact.trim()) lines.push(input.applicantContact.trim());
  lines.push("");
  lines.push(`Place: ${blank(input.place, "____________")}`);
  lines.push(`Date: ${today}`);

  return lines.join("\n");
}
