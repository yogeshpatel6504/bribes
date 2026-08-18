import type { Outcome } from "./types";

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];

export const DEPTS = [
  "Police", "Municipal corporation or nagar palika", "Regional Transport Office (RTO)",
  "Sub-Registrar / property registration", "Revenue and land records", "Electricity board",
  "Water supply and sewerage", "Public Works Department", "Government hospital or health", "Education",
  "Food and civil supplies (ration)", "Labour", "Commercial tax / GST", "Income tax", "Passport office",
  "Customs and excise", "Courts and judiciary", "Panchayat", "Pollution control board", "Fire department",
  "Railways", "Public sector bank", "Other",
];

export const OUTCOMES: Record<Outcome, string> = {
  paid: "I paid",
  "refused-got": "Refused, work still done",
  "refused-denied": "Refused, work blocked",
  asked: "Asked, walked away",
};

/** The rubber stamp on a card encodes the outcome. It carries information; it is not decoration. */
export const STAMPS: Record<Outcome, string> = {
  paid: "No receipt issued",
  asked: "Payment refused",
  "refused-got": "Refused · work done",
  "refused-denied": "Refused · work blocked",
};

type StateBody = { body: string; tel: string; lok: string; act: string };

/* Anti-corruption authority by state. Contacts and portals change over time —
   the legal sheet tells the reader to confirm on the official site before relying on them. */
export const STATE_BODY: Record<string, StateBody> = {
  "Gujarat": { body: "Gujarat Anti-Corruption Bureau", tel: "1064", lok: "Gujarat Lokayukta", act: "Gujarat (Right of Citizens to Public Services) Act, 2013" },
  "Maharashtra": { body: "Maharashtra Anti-Corruption Bureau", tel: "1064", lok: "Maharashtra Lokayukta", act: "Maharashtra Right to Public Services Act, 2015" },
  "Delhi": { body: "Anti-Corruption Branch, Government of NCT of Delhi", tel: "1031", lok: "Delhi Lokayukta", act: "Delhi (Right of Citizen to Time Bound Delivery of Services) Act, 2011" },
  "Karnataka": { body: "Karnataka Lokayukta police wing", tel: "1064", lok: "Karnataka Lokayukta", act: "Karnataka Sakala Services Act, 2011" },
  "Tamil Nadu": { body: "Directorate of Vigilance and Anti-Corruption (DVAC)", tel: "1064", lok: "Tamil Nadu Lokayukta", act: "" },
  "Rajasthan": { body: "Rajasthan Anti-Corruption Bureau", tel: "1064", lok: "Rajasthan Lokayukta", act: "Rajasthan Guaranteed Delivery of Public Services Act, 2011" },
  "Uttar Pradesh": { body: "UP Anti-Corruption Organisation / Vigilance Establishment", tel: "1064", lok: "Uttar Pradesh Lokayukta", act: "UP Janhit Guarantee Adhiniyam, 2011" },
  "Madhya Pradesh": { body: "Special Police Establishment, MP Lokayukta", tel: "1064", lok: "Madhya Pradesh Lokayukta", act: "MP Lok Sewaon Ke Pradan Ki Guarantee Adhiniyam, 2010" },
  "Bihar": { body: "Vigilance Investigation Bureau, Bihar", tel: "1064", lok: "Bihar Lokayukta", act: "Bihar Right to Public Services Act, 2011" },
  "Kerala": { body: "Vigilance and Anti-Corruption Bureau, Kerala", tel: "1064", lok: "Kerala Lokayukta", act: "Kerala State Right to Service Act, 2012" },
  "Telangana": { body: "Telangana Anti-Corruption Bureau", tel: "1064", lok: "Telangana Lokayukta", act: "" },
  "Andhra Pradesh": { body: "Andhra Pradesh Anti-Corruption Bureau", tel: "1064", lok: "Andhra Pradesh Lokayukta", act: "" },
  "Punjab": { body: "Punjab Vigilance Bureau", tel: "1064", lok: "Punjab Lokpal", act: "Punjab Right to Service Act, 2011" },
  "Haryana": { body: "Haryana State Vigilance Bureau", tel: "1064", lok: "Haryana Lokayukta", act: "Haryana Right to Service Act, 2014" },
  "West Bengal": { body: "State Vigilance Commission, West Bengal", tel: "", lok: "West Bengal Lokayukta", act: "" },
  "Odisha": { body: "Odisha Vigilance Directorate", tel: "1064", lok: "Odisha Lokayukta", act: "Odisha Right to Public Services Act, 2012" },
  "Assam": { body: "Directorate of Vigilance and Anti-Corruption, Assam", tel: "1064", lok: "Assam Lokayukta", act: "" },
  "Jharkhand": { body: "Anti-Corruption Bureau, Jharkhand", tel: "1064", lok: "Jharkhand Lokayukta", act: "" },
  "Chhattisgarh": { body: "Anti-Corruption Bureau / EOW, Chhattisgarh", tel: "1064", lok: "Chhattisgarh Lokayukta", act: "" },
  "Uttarakhand": { body: "Vigilance Establishment, Uttarakhand", tel: "1064", lok: "Uttarakhand Lokayukta", act: "" },
  "Himachal Pradesh": { body: "State Vigilance and Anti-Corruption Bureau, HP", tel: "1064", lok: "Himachal Pradesh Lokayukta", act: "" },
  "Goa": { body: "Anti-Corruption Branch, Goa", tel: "1064", lok: "Goa Lokayukta", act: "" },
};

/** Central departments route to CVC and CPGRAMS, not to state ACBs. */
export const CENTRAL_DEPTS = ["Passport office", "Income tax", "Customs and excise", "Railways", "Public sector bank"];

export function stateBody(state: string): StateBody {
  return (
    STATE_BODY[state] ?? {
      body: "your State Anti-Corruption Bureau or Vigilance department",
      tel: "",
      lok: "the State Lokayukta",
      act: "",
    }
  );
}

export function routeFor(dept: string, state: string): string[] {
  const s = stateBody(state);

  if (CENTRAL_DEPTS.includes(dept)) {
    const extra =
      dept === "Public sector bank"
        ? [
            "The bank's own Chief Vigilance Officer. Every public sector bank has one, listed on its website.",
            "The RBI Ombudsman, if the money was tied to a loan, an account or a service decision.",
          ]
        : [
            "The Chief Vigilance Officer of that ministry or department.",
            "The CBI, which handles central government servants in serious cases.",
          ];
    return [
      "The Central Vigilance Commission at cvc.gov.in. This department answers to the central government, not to the state.",
      "CPGRAMS at pgportal.gov.in, for the service failure itself.",
      ...extra,
    ];
  }

  if (dept === "Courts and judiciary") {
    return [
      "The Registrar (Vigilance) of the High Court for that state. Complaints about court staff do not go to the police.",
      "The District Judge, who has administrative control over the district court establishment.",
      `${s.body}, where the person taking money is not judicial staff.`,
    ];
  }

  if (dept === "Police") {
    return [
      `${s.body}${s.tel ? ", helpline " + s.tel : ""}. It investigates police officers and is separate from the station involved.`,
      "The Superintendent of Police or the Police Commissioner for that district, in writing.",
      "The Police Complaints Authority in your state, set up after the Prakash Singh judgment.",
      "The State Human Rights Commission, if you were threatened or held.",
    ];
  }

  return [
    `${s.body}${s.tel ? ", helpline " + s.tel : ""}. It runs trap operations, and would rather be called before you pay than after.`,
    `${s.lok}, which takes written complaints against state officials.`,
    "The Vigilance Officer of that department, and the head of that office, in writing.",
  ];
}
