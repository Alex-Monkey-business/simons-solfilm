"use client";

import { useEffect, useRef, useState } from "react";
import type { JobVideo } from "./serviceDetails";
import { VideoStoryOverlay, type WipeHandle } from "./VideoStoryOverlay";

// Avslutningen, i sekunder etter at den starter: før-bildet sveiper på,
// står stille, og sveiper av.
const SWEEP = 1.1;
const HOLD_UNTIL = 2;

// Så lenge står et kort oppe, i sekunder for den som ser på. Det tas uansett
// ned litt før neste vindu er ferdig, så to kort aldri står samtidig.
const NOTE_SECONDS = 5.5;
const NOTE_GAP = 0.4;

const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

// `note` er kortet som står oppe: et av vinduene, så «før» og «etter».
// -1 er ingen.
type Stage = { done: number; note: number };

/**
 * En stående video av en jobb, med tekstplate og pauseknapp. Brukes i toppen
 * av bygg-siden og i «Om meg» på forsiden.
 *
 * Videoen er 3,4 MB mot en poster på under 40 kB, så den får ikke kilde før
 * siden er ferdig lastet og ruta faktisk er i nærheten av skjermen. Den
 * starter aldri av seg selv for den som har bedt om mindre bevegelse eller
 * sparer data — da står posteren, og knappen starter den.
 *
 * Knappen er ikke pynt: noe som beveger seg av seg selv i mer enn fem
 * sekunder skal kunne stoppes (WCAG 2.2.2).
 *
 * Har videoen en `story`, følger ruta med på hva som skjer i den: brikken
 * teller vinduene, hvert ferdige vindu får en strek rundt glasset, og et
 * kort spretter opp over det med fordelen. Alt leses av videoens egen
 * klokke, så det holder takten også etter pause og når videoen starter på
 * nytt.
 */
export function VideoTile({ video }: { video: JobVideo }) {
  const ref = useRef<HTMLVideoElement>(null);
  const wipe = useRef<WipeHandle>(null);
  const [src, setSrc] = useState<string | undefined>(undefined);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState<Stage>({ done: 0, note: -1 });
  // Har brukeren selv satt på pause, skal den ikke starte igjen bare fordi
  // ruta kom tilbake i bildet.
  const stoppedByUser = useRef(false);
  const { story } = video;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    if (still || saveData) return;

    let io: IntersectionObserver | undefined;
    let timer = 0;
    const watch = () => {
      timer = window.setTimeout(() => {
        io = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setSrc(video.src);
              if (!stoppedByUser.current) el.play().catch(() => {});
            } else {
              el.pause();
            }
          },
          { rootMargin: "200px 0px" },
        );
        io.observe(el);
      }, 300);
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", watch);
      io?.disconnect();
    };
  }, [video.src]);

  // play() rett etter at kilden er satt treffer en video uten kilde. Denne
  // kjører etter at React har skrevet src til elementet.
  useEffect(() => {
    if (src && !stoppedByUser.current) ref.current?.play().catch(() => {});
  }, [src]);

  // Leser videoens klokke for hvert bilde mens den spiller. React får bare
  // beskjed når noe faktisk bytter (et vindu blir ferdig, et kort skal opp
  // eller ned); sveipet skrives rett til SVG-en.
  useEffect(() => {
    const el = ref.current;
    if (!story || !playing || !el) return;
    let raf = 0;
    let wiping = false;
    // Den som har bedt om mindre bevegelse og likevel starter videoen, får
    // den i vanlig fart.
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { steps } = story;
    const lastDoneAt = steps[steps.length - 1].doneAt;
    const tick = () => {
      const t = el.currentTime;
      const since = t - story.finale.startAt;
      const inFinale = since >= 0;
      const done = steps.filter((step) => t >= step.doneAt).length;

      // Farten settes her og ikke én gang ved start: en video som får ny
      // kilde, faller tilbake til vanlig fart. Etter det siste vinduet er
      // det bare noen sekunder igjen til avslutningen, og i halvannen fart
      // rekker ingen å lese det siste kortet.
      const rate = calm || t >= lastDoneAt ? 1 : story.rate;
      if (el.playbackRate !== rate) el.playbackRate = rate;

      let note = -1;
      if (inFinale) {
        note = steps.length + (since < HOLD_UNTIL ? 0 : 1);
      } else if (done > 0) {
        const next = steps[done]?.doneAt ?? story.finale.startAt;
        const until = Math.min(
          steps[done - 1].doneAt + NOTE_SECONDS * rate,
          next - NOTE_GAP,
        );
        if (t < until) note = done - 1;
      }

      if (inFinale) {
        wiping = true;
        if (since < SWEEP) wipe.current?.set(1, easeInOut(since / SWEEP));
        else if (since < HOLD_UNTIL) wipe.current?.set(1, 1);
        else if (since < HOLD_UNTIL + SWEEP)
          wipe.current?.set(2, easeInOut((since - HOLD_UNTIL) / SWEEP));
        else wipe.current?.set(0, 0);
      } else if (wiping) {
        wiping = false;
        wipe.current?.set(0, 0);
      }

      setStage((prev) =>
        prev.done === done && prev.note === note ? prev : { done, note },
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, story]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (!src) {
      stoppedByUser.current = false;
      setSrc(video.src);
      return;
    }
    if (el.paused) {
      stoppedByUser.current = false;
      el.play().catch(() => {});
    } else {
      stoppedByUser.current = true;
      el.pause();
    }
  };

  // Før videoen har spilt, sier brikken hva ruta er. Etterpå hvor langt
  // jobben er kommet.
  const chip =
    !story || !started
      ? `Video · ${video.length}`
      : stage.done < story.steps.length
        ? `${story.unit} ${stage.done + 1} av ${story.steps.length}`
        : "Ferdig";

  return (
    <figure className="relative aspect-[9/16] w-full overflow-hidden rounded-[var(--r-card)] border border-line-strong bg-bg-card">
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={video.poster}
        src={src}
        aria-label={video.alt}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
        }}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover"
      />

      {story ? (
        <VideoStoryOverlay
          ref={wipe}
          story={story}
          done={stage.done}
          note={stage.note}
          loaded={Boolean(src)}
        />
      ) : null}

      <div className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-white/15 bg-bg/80 px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.16em] text-text backdrop-blur-md">
        {chip}
      </div>

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Sett videoen på pause" : "Spill av videoen"}
        className="press absolute right-3 top-2 inline-flex size-11 items-center justify-center rounded-full border border-white/15 bg-bg/80 text-text backdrop-blur-md hover:border-text"
        style={{ transition: "border-color 220ms var(--ease-out)" }}
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-[18px] fill-current">
          {playing ? (
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          ) : (
            <path d="M8 4.5v15l12-7.5z" />
          )}
        </svg>
      </button>

      <figcaption className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-col gap-2 rounded-[var(--r-lg)] border border-white/10 bg-bg/80 px-5 py-4 backdrop-blur-md">
        <p className="text-base leading-snug text-text">{video.caption}</p>
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-text-muted">
          {video.meta}
        </p>
      </figcaption>
    </figure>
  );
}
