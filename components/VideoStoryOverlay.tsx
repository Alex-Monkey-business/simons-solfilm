"use client";

import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type Ref,
} from "react";
import type { Point, VideoStory } from "./serviceDetails";
import styles from "./VideoStory.module.css";

/**
 * Det VideoTile styrer før-bildet med, bilde for bilde. Det går utenom React:
 * sveipet flytter seg seksti ganger i sekundet, og en ny opptegning av hele
 * ruta for hver av dem ville hakket.
 *
 * Fase 1 legger før-bildet på fra venstre, fase 2 tar det av igjen fra
 * venstre, så streken går samme vei begge gangene. Fase 0 er borte.
 */
export type WipeHandle = {
  set: (phase: 0 | 1 | 2, progress: number) => void;
};

const points = (shape: Point[]) => shape.map(([x, y]) => `${x},${y}`).join(" ");

/**
 * Det som ligger oppå en jobbvideo: en tynn strek rundt hvert vindu som er
 * ferdig, et kort som spretter opp over vinduet og sier hva filmen gjør, og
 * før-bildet som sveiper over glasset til slutt.
 *
 * Strekene er tegnet i videoens egne piksler og skalert som videoen, så de
 * følger glasset. Kortene er vanlig tekst i skjermpiksler, så de er like
 * lette å lese i en liten rute som i en stor. De plasseres i prosent av
 * ruta, og det stemmer fordi ruta har samme format som videoen.
 */
export function VideoStoryOverlay({
  story,
  done,
  note,
  loaded,
  ref,
}: {
  story: VideoStory;
  // Hvor mange vinduer som er ferdige.
  done: number;
  // Kortet som står oppe: et av vinduene, så «før» og «etter». -1 er ingen.
  note: number;
  // Før-bildet hentes først når videoen selv har fått kilde.
  loaded: boolean;
  ref: Ref<WipeHandle>;
}) {
  const id = useId();
  const clip = useRef<SVGRectElement>(null);
  const line = useRef<SVGLineElement>(null);
  const still = useRef<SVGImageElement>(null);
  const reduced = useRef(false);

  const [width, height] = story.size;
  const { panes } = story.finale;
  const xs = panes.flat().map(([x]) => x);
  const ys = panes.flat().map(([, y]) => y);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);

  // Der streken fra kortet treffer vinduet: midt på overkanten av glasset.
  const anchors = story.steps.map(({ outline: [a, b] }): Point => [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
  ]);
  // Kortene til vinduene venter til streken rundt glasset er på vei rundt.
  // «Før» og «etter» har ikke noe å vente på, og er så korte at de bare er
  // så brede som teksten.
  const notes = [
    ...story.steps.map((step, i) => ({
      ...step.note,
      x: anchors[i][0],
      wait: "420ms",
      fit: false,
    })),
    { ...story.finale.before, x: (left + right) / 2, wait: "0ms", fit: true },
    { ...story.finale.after, x: (left + right) / 2, wait: "0ms", fit: true },
  ];

  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      set(phase, progress) {
        const c = clip.current;
        const l = line.current;
        const s = still.current;
        if (!c || !l) return;

        // Ingen strek som farer over glasset for den som har bedt om mindre
        // bevegelse: før-bildet toner inn og ut på stedet.
        if (reduced.current) {
          c.setAttribute("x", String(left));
          c.setAttribute("width", String(phase === 0 ? 0 : right - left));
          if (s)
            s.style.opacity = String(phase === 1 ? progress : 1 - progress);
          return;
        }

        const x = left + (right - left) * progress;
        if (phase === 1) {
          c.setAttribute("x", String(left));
          c.setAttribute("width", String(x - left));
        } else if (phase === 2) {
          c.setAttribute("x", String(x));
          c.setAttribute("width", String(right - x));
        } else {
          c.setAttribute("width", "0");
        }
        l.setAttribute("x1", String(x));
        l.setAttribute("x2", String(x));
        l.dataset.on = String(
          phase !== 0 && progress > 0.001 && progress < 0.999,
        );
      },
    }),
    [left, right],
  );

  return (
    <>
      <svg
        aria-hidden
        viewBox={`0 0 ${width} ${height}`}
        // Samme utsnitt som videoens object-cover.
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <clipPath id={`${id}-panes`}>
            {panes.map((pane, i) => (
              <polygon key={i} points={points(pane)} />
            ))}
          </clipPath>
          <clipPath id={`${id}-wipe`}>
            <rect ref={clip} x={left} y={top} width={0} height={bottom - top} />
          </clipPath>
        </defs>

        {loaded ? (
          <g clipPath={`url(#${id}-panes)`}>
            <g clipPath={`url(#${id}-wipe)`}>
              <image
                ref={still}
                href={story.finale.still.src}
                x={story.finale.still.x}
                y={story.finale.still.y}
                width={story.finale.still.width}
                height={story.finale.still.height}
                preserveAspectRatio="none"
              />
            </g>
          </g>
        ) : null}

        {story.steps.map((step, i) => (
          <polygon
            key={i}
            points={points(step.outline)}
            pathLength={1}
            data-done={i < done}
            className={styles.outline}
          />
        ))}

        {anchors.map(([x, y], i) => (
          <g key={i} data-on={note === i} className={styles.stem}>
            <line x1={x} y1={y} x2={x} y2={story.notesY} pathLength={1} />
            <circle cx={x} cy={y} r={3.2} />
          </g>
        ))}

        <line
          ref={line}
          x1={left}
          x2={left}
          y1={top - 8}
          y2={bottom + 8}
          className={styles.sweep}
        />
      </svg>

      <div aria-hidden className="pointer-events-none absolute inset-0">
        {notes.map((item, i) => (
          <div
            key={i}
            data-on={note === i}
            data-fit={item.fit}
            className={`${styles.note} rounded-[var(--r-md)] border border-white/10 bg-bg/80 px-3.5 py-2 backdrop-blur-md`}
            style={
              {
                "--x": `${(item.x / width) * 100}%`,
                "--wait": item.wait,
                bottom: `${(1 - story.notesY / height) * 100}%`,
              } as CSSProperties
            }
          >
            <p className="text-[15px] leading-tight text-text">{item.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-text/80">
              {item.text}
            </p>
          </div>
        ))}
      </div>

      {/* Kortene kommer og går med videoen. Den som bruker skjermleser, får
        fordelene samlet i stedet. */}
      <ul className="sr-only">
        {story.steps.map((step, i) => (
          <li key={i}>
            {step.note.title}. {step.note.text}
          </li>
        ))}
      </ul>
    </>
  );
}
