/** Adds "in" to elements marked .reveal as they scroll into view, once. */
export function revealOnScroll(reducedMotion: () => boolean): void {
  const targets = document.querySelectorAll<HTMLElement>(".reveal");
  if (reducedMotion() || !("IntersectionObserver" in window)) {
    targets.forEach((element) => element.classList.add("in"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  targets.forEach((element) => observer.observe(element));
}
