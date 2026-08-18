export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth scrolling is JavaScript, so the CSS media query does not reach it. */
export function scrollTo(el: Element | null | undefined, block: ScrollLogicalPosition = "start") {
  el?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block });
}
