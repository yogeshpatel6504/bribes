import type { Metadata } from "next";
import LegalHelpPage from "@/components/legal/LegalHelpPage";

export const metadata: Metadata = {
  title: "Legal help — Bina Raseed",
  description: "Free legal aid under the Legal Services Authorities Act, and a referral to a panel advocate.",
};

export default function Page() {
  return <LegalHelpPage />;
}
