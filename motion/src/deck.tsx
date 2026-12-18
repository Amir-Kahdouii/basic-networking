import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { createRef } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { Slide } from "./Composition";
import { duration, fps, scenes, stepFrames } from "./scenes";
import "./viewport.css";
import "./deck.css";

const stage = document.querySelector<HTMLElement>(".deck-stage")!;
const dialog = document.querySelector("dialog")!;
const notes = document.querySelectorAll("template");
const playButton = document.querySelector<HTMLButtonElement>("#play")!;
const root = createRoot(document.getElementById("screen")!);
const player = createRef<PlayerRef>();
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const size = {
  compositionWidth: 1920,
  compositionHeight: 1080,
  fps,
  style: { width: 1920, height: 1080 },
};
let current = -1,
  resume = false;
function fit() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  stage.style.transform =
    "translate(" +
    (innerWidth - 1920 * scale) / 2 +
    "px," +
    (innerHeight - 1080 * scale) / 2 +
    "px) scale(" +
    scale +
    ")";
}
function playing(value: boolean) {
  playButton.classList.toggle("paused", !value);
  playButton.title = value ? "مکث (P)" : "پخش (P)";
  playButton.setAttribute("aria-label", playButton.title);
}
function show(index: number) {
  index = Math.max(0, Math.min(index, scenes.length - 1));
  if (index === current) return;
  if (dialog.open) {
    resume = false;
    dialog.close();
  }
  current = index;
  history.replaceState(null, "", "#" + (index + 1));
  const scene = scenes[index];
  playing(!reduced.matches);
  root.render(
    <Player
      key={index}
      {...size}
      component={Slide}
      inputProps={{ index }}
      durationInFrames={duration(scene)}
      ref={(instance) => {
        player.current = instance;
        instance?.addEventListener("play", () => playing(true));
        instance?.addEventListener("pause", () => playing(false));
      }}
      initiallyMuted
      loop
      autoPlay={!reduced.matches}
      initialFrame={reduced.matches ? Math.round(0.45 * stepFrames(scene)) : 0}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      spaceKeyToPlayOrPause={false}
      numberOfSharedAudioTags={0}
    />,
  );
}
function goToHash() {
  show((parseInt(location.hash.slice(1), 10) || 1) - 1);
}
function toggleNotes() {
  if (dialog.open) return dialog.close();
  resume = !!player.current?.isPlaying();
  player.current?.pause();
  dialog
    .querySelector("article")!
    .replaceChildren(notes[current].content.cloneNode(true));
  dialog.showModal();
}
dialog.onclose = () => {
  if (resume) player.current?.play();
};
function replay() {
  player.current?.seekTo(0);
  player.current?.play();
}
function stepBy(n: number) {
  const ref = player.current;
  if (!ref) return;
  ref.pause();
  const scene = scenes[current],
    unit = stepFrames(scene);
  const step = Math.floor(ref.getCurrentFrame() / unit) + n;
  const total = duration(scene);
  ref.seekTo((Math.round((step + 0.52) * unit) + total) % total);
}
function full() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.();
}
const keys: Record<string, () => void> = {
  ArrowLeft: () => show(current + 1),
  ArrowDown: () => show(current + 1),
  PageDown: () => show(current + 1),
  Space: () => show(current + 1),
  ArrowRight: () => show(current - 1),
  ArrowUp: () => show(current - 1),
  PageUp: () => show(current - 1),
  Home: () => show(0),
  End: () => show(scenes.length - 1),
  KeyP: () => player.current?.toggle(),
  KeyR: replay,
  KeyF: full,
  BracketLeft: () => stepBy(-1),
  BracketRight: () => stepBy(1),
};
addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === "KeyN") return toggleNotes();
  if (
    dialog.open ||
    (event.code === "Space" && event.target instanceof HTMLButtonElement)
  )
    return;
  if (keys[event.code]) {
    event.preventDefault();
    keys[event.code]();
  }
});
stage.onclick = (event) => {
  if ((event.target as Element).closest("button")) return;
  const rect = stage.getBoundingClientRect();
  show(current + (event.clientX - rect.left > rect.width * 0.65 ? -1 : 1));
};
document.querySelectorAll("button").forEach((button) => {
  button.onclick = () => {
    button.blur();
    if (button.dataset.key) keys[button.dataset.key]();
    else toggleNotes();
  };
});
addEventListener("hashchange", goToHash);
addEventListener("resize", fit);
fit();
goToHash();

// Keep a single live player. Only prepare stills of the other slides for print.
let printRoot: ReturnType<typeof createRoot> | undefined;
addEventListener("beforeprint", () => {
  if (printRoot) return;
  printRoot = createRoot(document.getElementById("print")!);
  flushSync(() =>
    printRoot!.render(
      <>
        {scenes.map((scene, index) => (
          <div key={scene.id} className="slide">
            <Slide
              index={index}
              stillFrame={Math.round(stepFrames(scene) * 0.48)}
            />
          </div>
        ))}
      </>,
    ),
  );
});
addEventListener("afterprint", () => {
  printRoot?.unmount();
  printRoot = undefined;
});
