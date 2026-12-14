/** Big centred text over a stage, such as "ROUND 1" or "TODAY WINS". Each call restarts its animation. */
export function callout(
  element: HTMLElement,
  text: string,
  tone: "plain" | "today" | "yesterday" | "draw" = "plain",
): void {
  element.textContent = text;
  element.dataset.tone = tone;
  element.classList.remove("show");
  // Reading layout here restarts the CSS animation on the next class change.
  void element.offsetWidth;
  element.classList.add("show");
}

export function clearCallout(element: HTMLElement): void {
  element.classList.remove("show");
  element.textContent = "";
}
