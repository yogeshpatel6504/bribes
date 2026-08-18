/* Codes avoid 0/O and 1/I, because people read these off scraps of paper.
   They are the only retrieval key; there are no accounts. */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function block(n: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export const privateCode = () => `PVT-${block(4)}-${block(4)}`;
export const legalCode = () => `LEG-${block(4)}-${block(4)}`;

/** Public reference. In the real app this is issued server-side from a sequence. */
export const reportRef = () => `BR-${new Date().getFullYear()}-${block(6)}`;
