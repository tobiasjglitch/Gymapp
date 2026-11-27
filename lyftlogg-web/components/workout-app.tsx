"use client";

import {
  BarChart3,
  Check,
  ChevronDown,
  CircleUserRound,
  Dumbbell,
  Eye,
  History,
  House,
  LoaderCircle,
  Pause,
  Play,
  Save,
  Settings2,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { demoForExercise, trainingDays, type Exercise } from "@/lib/demo-data";
import type { ProgramExercise, WorkoutSetInput } from "@/lib/types";

type ExerciseState = Exercise & { completed: boolean; demoOpen: boolean };

const STORAGE_KEY = "lyftlogg-web-draft-v1";
const TIMER_KEY = "lyftlogg-web-timer-v1";

const draftKey = (dayId: string) => `${STORAGE_KEY}-${dayId}`;

function localDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function formatTime(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

function Stepper({
  label,
  value,
  step,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="stepper">
      <span>{label}</span>
      <div>
        <button type="button" onClick={() => onChange(Math.max(0, value - step))} aria-label={`Minska ${label}`}>
          -
        </button>
        <input
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(Number(event.target.value) || 0)}
          aria-label={label}
        />
        <button type="button" onClick={() => onChange(value + step)} aria-label={`Öka ${label}`}>
          +
        </button>
      </div>
    </label>
  );
}

export function WorkoutApp({ profileName, accessToken }: { profileName: string; accessToken: string }) {
  const [dayId, setDayId] = useState(trainingDays[0].id);
  const [exercises, setExercises] = useState<ExerciseState[]>([]);
  const [timerStartedAt, setTimerStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saved" | "saving" | "error">("idle");
  const [saveMessage, setSaveMessage] = useState("");
  const [programLoading, setProgramLoading] = useState(true);

  const activeDay = useMemo(
    () => trainingDays.find((day) => day.id === dayId) ?? trainingDays[0],
    [dayId],
  );
  const completedCount = exercises.filter((exercise) => exercise.completed).length;

  useEffect(() => {
    const timer = window.localStorage.getItem(TIMER_KEY);
    if (timer) setTimerStartedAt(Number(timer));
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadProgram() {
      setProgramLoading(true);
      setSaveMessage("");
      const response = await fetch(`/api/program?day=${encodeURIComponent(activeDay.label)}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        if (!cancelled) {
          setExercises([]);
          setSaveMessage(payload.error ?? "Programmet kunde inte laddas.");
          setSaveState("error");
          setProgramLoading(false);
        }
        return;
      }
      const loaded = (payload.exercises as ProgramExercise[]).map((exercise) => {
        const technique = demoForExercise(exercise.name);
        const defaultReps = exercise.startReps.length
          ? exercise.startReps
          : Array.from({ length: exercise.sets }, () => exercise.repMin);
        return {
          id: exercise.exerciseId,
          name: exercise.name,
          sets: exercise.sets,
          repMin: exercise.repMin,
          repMax: exercise.repMax,
          weight: exercise.startWeightKg ?? 0,
          reps: defaultReps,
          ...technique,
          completed: false,
          demoOpen: false,
        };
      });
      let next = loaded;
      const draft = window.localStorage.getItem(draftKey(dayId));
      if (draft) {
        try {
          const parsed = JSON.parse(draft) as { dayId: string; exercises: ExerciseState[] };
          const validIds = new Set(loaded.map((exercise) => exercise.id));
          if (parsed.dayId === dayId && parsed.exercises.every((exercise) => validIds.has(exercise.id))) {
            next = parsed.exercises;
          }
        } catch {
          window.localStorage.removeItem(draftKey(dayId));
        }
      }
      if (!cancelled) {
        setExercises(next);
        setProgramLoading(false);
      }
    }
    void loadProgram();
    return () => { cancelled = true; };
  }, [accessToken, activeDay.label, dayId]);

  useEffect(() => {
    if (programLoading) return;
    window.localStorage.setItem(draftKey(dayId), JSON.stringify({ dayId, exercises }));
    setSaveState("saved");
    const timeout = window.setTimeout(() => setSaveState("idle"), 1200);
    return () => window.clearTimeout(timeout);
  }, [dayId, exercises, programLoading]);

  useEffect(() => {
    if (!timerStartedAt) {
      setElapsed(0);
      return;
    }
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - timerStartedAt) / 1000)));
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [timerStartedAt]);

  useEffect(() => {
    if (!timerStartedAt || !("wakeLock" in navigator)) return;
    let lock: { release: () => Promise<void> } | undefined;
    navigator.wakeLock.request("screen").then((result) => (lock = result)).catch(() => undefined);
    return () => void lock?.release();
  }, [timerStartedAt]);

  function startTimer() {
    const startedAt = Date.now();
    setTimerStartedAt(startedAt);
    window.localStorage.setItem(TIMER_KEY, String(startedAt));
  }

  function stopTimer() {
    setTimerStartedAt(null);
    window.localStorage.removeItem(TIMER_KEY);
  }

  function selectDay(nextDayId: string) {
    setProgramLoading(true);
    setDayId(nextDayId);
    setExercises([]);
  }

  function updateExercise(id: number, patch: Partial<ExerciseState>) {
    setExercises((current) => current.map((exercise) => (exercise.id === id ? { ...exercise, ...patch } : exercise)));
  }

  function updateReps(id: number, index: number, reps: number) {
    setExercises((current) =>
      current.map((exercise) => {
        if (exercise.id !== id) return exercise;
        const next = [...exercise.reps];
        next[index] = Math.max(0, reps);
        return { ...exercise, reps: next };
      }),
    );
  }

  async function finishWorkout() {
    if (!completedCount) return;
    setSaveState("saving");
    setSaveMessage("");
    const clientTokenKey = `${STORAGE_KEY}-token-${dayId}`;
    let clientToken = window.localStorage.getItem(clientTokenKey);
    if (!clientToken) {
      clientToken = crypto.randomUUID();
      window.localStorage.setItem(clientTokenKey, clientToken);
    }
    const sets: WorkoutSetInput[] = exercises
      .filter((exercise) => exercise.completed)
      .flatMap((exercise) => exercise.reps.map((reps, index) => ({
        exerciseId: exercise.id,
        setNo: index + 1,
        reps,
        weightKg: exercise.weight,
        isPr: false,
      })));
    try {
      const response = await fetch("/api/workouts", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          workoutDate: localDate(),
          dayName: activeDay.label,
          notes: "",
          sets,
          clientToken,
        }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.workoutId) throw new Error(payload.error ?? "Passet kunde inte sparas.");
      window.localStorage.removeItem(draftKey(dayId));
      window.localStorage.removeItem(clientTokenKey);
      stopTimer();
      setExercises((current) => current.map((exercise) => ({ ...exercise, completed: false })));
      setSaveMessage("Passet är sparat i historiken.");
      setSaveState("saved");
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : "Passet kunde inte sparas.");
      setSaveState("error");
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Lyftlogg startsida">
          <span className="brand-mark"><Dumbbell size={19} strokeWidth={2.4} /></span>
          <span>LYFTLOGG</span>
        </a>
        <button className="profile-button" type="button">
          <span><small>Profil</small>{profileName}</span>
          <CircleUserRound size={23} />
        </button>
      </header>

      <section className="workout-head" id="top">
        <div>
          <p className="eyebrow">Dagens träning</p>
          <h1>{activeDay.label}</h1>
          <p>{activeDay.focus}</p>
        </div>
        <div className={`timer ${timerStartedAt ? "timer-active" : ""}`}>
          <span>{formatTime(elapsed)}</span>
          <button type="button" onClick={timerStartedAt ? stopTimer : startTimer} aria-label={timerStartedAt ? "Pausa pass" : "Starta pass"}>
            {timerStartedAt ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
          </button>
        </div>
      </section>

      <nav className="day-switcher" aria-label="Välj träningspass">
        {trainingDays.map((day) => (
          <button key={day.id} className={day.id === dayId ? "active" : ""} onClick={() => selectDay(day.id)} type="button">
            {day.label.replace("Pass ", "")}
          </button>
        ))}
      </nav>

      <div className="progress-line">
        <span>{exercises.length ? `${completedCount} av ${exercises.length} övningar` : "Programmet kommer i nästa byggsteg"}</span>
        <span className={saveState === "saved" ? "save-flash" : ""}><Check size={14} /> {saveState === "saving" ? "Sparar" : "Utkast sparat"}</span>
      </div>

      <section className="exercise-list" aria-label="Övningar">
        {programLoading && <div className="loading-row"><LoaderCircle className="spin" size={21} /> Hämtar programmet</div>}
        {!programLoading && saveState === "error" && !exercises.length && <div className="error-row">{saveMessage}</div>}
        {exercises.map((exercise, exerciseIndex) => (
          <article className={`exercise ${exercise.completed ? "exercise-complete" : ""}`} key={exercise.id}>
            <div className="exercise-title">
              <span className="exercise-number">{String(exerciseIndex + 1).padStart(2, "0")}</span>
              <div>
                <h2>{exercise.name}</h2>
                <p>{exercise.sets} set · {exercise.repMin}-{exercise.repMax} reps</p>
              </div>
              <button
                className="complete-button"
                type="button"
                onClick={() => updateExercise(exercise.id, { completed: !exercise.completed })}
                aria-label={exercise.completed ? "Markera som inte klar" : "Markera som klar"}
                aria-pressed={exercise.completed}
              >
                <Check size={20} />
              </button>
            </div>

            <div className="exercise-controls">
              <Stepper label="Vikt kg" value={exercise.weight} step={0.5} onChange={(weight) => updateExercise(exercise.id, { weight })} />
              <div className="rep-grid">
                {exercise.reps.map((reps, index) => (
                  <label key={index}>
                    <span>Set {index + 1}</span>
                    <input inputMode="numeric" value={reps} onChange={(event) => updateReps(exercise.id, index, Number(event.target.value) || 0)} />
                  </label>
                ))}
              </div>
            </div>

            <button className="technique-toggle" type="button" onClick={() => updateExercise(exercise.id, { demoOpen: !exercise.demoOpen })}>
              <span><Eye size={17} /> Visa utförande</span>
              <ChevronDown className={exercise.demoOpen ? "rotate" : ""} size={18} />
            </button>
            {exercise.demoOpen && (
              <div className="technique-panel">
                {exercise.demo && <Image src={exercise.demo} width={560} height={360} unoptimized alt={`Animerat utförande av ${exercise.name}`} />}
                <p>{exercise.cue}</p>
              </div>
            )}
          </article>
        ))}
      </section>

      {exercises.length > 0 && (
        <section className="finish-bar">
          <div>
            <span>{completedCount}/{exercises.length} klara</span>
            <strong>{timerStartedAt ? formatTime(elapsed) : "Passet väntar"}</strong>
          </div>
          <button type="button" disabled={!completedCount || saveState === "saving"} onClick={finishWorkout}>
            <Save size={18} /> {saveState === "saving" ? "Sparar..." : "Spara pass"}
          </button>
        </section>
      )}
      {saveMessage && exercises.length > 0 && <div className={`save-message ${saveState}`}>{saveMessage}</div>}

      <nav className="bottom-nav" aria-label="Huvudmeny">
        <a className="active" href="#top"><House size={20} /><span>Idag</span></a>
        <button type="button"><Settings2 size={20} /><span>Program</span></button>
        <button type="button"><BarChart3 size={20} /><span>Utveckling</span></button>
        <button type="button"><History size={20} /><span>Historik</span></button>
      </nav>
    </main>
  );
}
