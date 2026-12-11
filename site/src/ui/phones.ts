import { t, onLanguageChange, type MessageKey } from "../i18n";

const SHOTS = [
  { id: "home", src: new URL("../../../docs/screenshots/home.png", import.meta.url).href },
  { id: "diet", src: new URL("../../../docs/screenshots/diet.png", import.meta.url).href },
  { id: "focus", src: new URL("../../../docs/screenshots/focus.png", import.meta.url).href },
  { id: "tasks", src: new URL("../../../docs/screenshots/tasks.png", import.meta.url).href },
  { id: "profile", src: new URL("../../../docs/screenshots/profile.png", import.meta.url).href },
  { id: "home-dark", src: new URL("../../../docs/screenshots/home-dark.png", import.meta.url).href },
] as const;

/** Real screenshots of the app, rendered by its Robolectric tests, in pixel phone frames. */
export function renderPhones(list: HTMLElement): void {
  const captions: Array<[HTMLElement, HTMLImageElement, MessageKey]> = [];
  for (const shot of SHOTS) {
    const item = document.createElement("li");
    item.className = "phone reveal";
    const figure = document.createElement("figure");
    const frame = document.createElement("div");
    frame.className = "phone-frame";
    const image = document.createElement("img");
    image.src = shot.src;
    image.width = 539;
    image.height = 1199;
    image.loading = "lazy";
    image.decoding = "async";
    frame.append(image);
    const caption = document.createElement("figcaption");
    figure.append(frame, caption);
    item.append(figure);
    list.append(item);
    captions.push([caption, image, `shot.${shot.id}` as MessageKey]);
  }
  const render = (): void => {
    for (const [caption, image, key] of captions) {
      caption.textContent = t(key);
      image.alt = t(key);
    }
  };
  render();
  onLanguageChange(render);
}
