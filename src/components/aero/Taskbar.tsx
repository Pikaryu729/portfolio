"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { Icon } from "./Icons";
import styles from "./Aero.module.css";

function Clock() {
  const [now, setNow] = useState<Date>();

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <time className={styles.clock} dateTime={now?.toISOString()}>
      {now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
      <br />
      {now?.toLocaleDateString("en-US")}
    </time>
  );
}

const chords = [
  [0, 4, 7, 11],
  [7, 11, 14, 19],
  [9, 12, 16, 19],
  [5, 9, 12, 16],
];
const melody = [0, 2, 1, 3, 2, 3, 1, 2];

function chime(audio: AudioContext, step: number) {
  const chord = chords[Math.floor(step / 8) % chords.length];
  const notes = [chord[melody[step % 8]]];
  if (step % 8 === 0) notes.push(...chord.map((note) => note - 12));

  const time = audio.currentTime;
  for (const note of notes) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 293.66 * 2 ** (note / 12);
    volume.gain.setValueAtTime(0, time);
    volume.gain.linearRampToValueAtTime(0.038, time + 0.09);
    volume.gain.exponentialRampToValueAtTime(0.0001, time + 2.9);
    tone.connect(volume).connect(audio.destination);
    tone.start();
    tone.stop(time + 3);
  }
}

function MusicButton() {
  const audio = useRef<AudioContext | null>(null);
  const step = useRef(0);
  const [playing, setPlaying] = useState(false);
  const label = playing ? "Pause music" : "Play music";

  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );

  useEffect(() => {
    const context = audio.current;
    if (!playing || !context) return;
    const playNote = () => chime(context, step.current++);
    playNote();
    const timer = window.setInterval(playNote, 430);
    return () => window.clearInterval(timer);
  }, [playing]);

  function toggle() {
    const context = (audio.current ??= new AudioContext());
    if (playing) void context.suspend();
    else void context.resume();
    setPlaying(!playing);
  }

  return (
    <button
      className={`${styles.tab} ${styles.music}`}
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label}
    >
      ♫ <span>{label}</span>
    </button>
  );
}

export const sections = [
  { id: "home", name: "Home", icon: "globe" },
  { id: "projects", name: "Projects", icon: "folder" },
  { id: "skills", name: "Toolkit", icon: "leaf" },
  { id: "contact", name: "Contact", icon: "mail" },
] as const;

type TaskbarProps = {
  navigate: (view: string) => void;
  minimize: () => void;
  toggleWindow: () => void;
  minimized: boolean;
};

export default function Taskbar({
  navigate,
  minimize,
  toggleWindow,
  minimized,
}: TaskbarProps) {
  return (
    <>
      <div
        id="start-menu"
        popover="auto"
        className={`${styles.menu} ${styles.glass}`}
      >
        {sections.map(({ id, name, icon }) => (
          <button
            key={id}
            popoverTarget="start-menu"
            popoverTargetAction="hide"
            onClick={() => navigate(id)}
          >
            <Icon name={icon} />
            {id === "home" ? "My Portfolio" : name}
          </button>
        ))}
        <a href="https://blog.ryushinwells.com/">
          <Icon name="paper" />
          Blog
        </a>
        <Link href="/classic">
          <Icon name="globe" />
          Classic portfolio
        </Link>
        <button
          popoverTarget="start-menu"
          popoverTargetAction="hide"
          onClick={minimize}
        >
          Show desktop
        </button>
      </div>
      <div className={styles.task}>
        <button
          className={styles.start}
          popoverTarget="start-menu"
          aria-label="Start"
        >
          <Icon name="leaf" />
        </button>
        <button
          className={styles.tab}
          onClick={toggleWindow}
          aria-label="Toggle portfolio"
          aria-expanded={!minimized}
          aria-controls="portfolio-window"
        >
          <Icon name="globe" />
          <span>{site.name}</span>
        </button>
        <MusicButton />
        <Clock />
      </div>
    </>
  );
}
