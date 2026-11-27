export type Exercise = {
  id: number;
  name: string;
  sets: number;
  repMin: number;
  repMax: number;
  weight: number;
  reps: number[];
  demo: string;
  cue: string;
};

export type TrainingDay = {
  id: string;
  label: string;
  focus: string;
  exercises: Exercise[];
};

export const trainingDays: TrainingDay[] = [
  {
    id: "pass-1",
    label: "Pass 1",
    focus: "Bröst & övre rygg",
    exercises: [
      { id: 1, name: "Lutande hantelpress", sets: 4, repMin: 6, repMax: 10, weight: 22, reps: [8, 8, 8, 8], demo: "/demos/incline_press.gif", cue: "Skulderblad bakåt och nedåt. Pressa i en mjuk båge." },
      { id: 2, name: "Nautilus lat pulldown", sets: 3, repMin: 8, repMax: 12, weight: 45, reps: [10, 10, 10], demo: "/demos/neutral_grip_pulldown.gif", cue: "Dra armbågarna mot höften utan att luta långt bak." },
      { id: 3, name: "Bröststödd rodd", sets: 3, repMin: 8, repMax: 12, weight: 35, reps: [10, 10, 10], demo: "/demos/chest_supported_high_row.gif", cue: "Håll bröstet i stödet och avsluta med armbågarna bakom kroppen." },
      { id: 4, name: "Sidolyft hantlar", sets: 3, repMin: 12, repMax: 20, weight: 7, reps: [15, 15, 15], demo: "/demos/lateral_raise.gif", cue: "Låt armbågen leda och stanna strax under axelhöjd." }
    ]
  },
  { id: "pass-2", label: "Pass 2", focus: "Rumpa & ben", exercises: [] },
  { id: "pass-3", label: "Pass 3", focus: "Fria vikter", exercises: [] },
  { id: "pass-4", label: "Pass 4", focus: "Rygg & rumpa", exercises: [] }
];

const demos: Array<[string[], string, string]> = [
  [["lutande hantelpress"], "/demos/incline_press.gif", "Skulderblad bakåt och nedåt. Pressa i en mjuk båge."],
  [["latsdrag", "pulldown"], "/demos/neutral_grip_pulldown.gif", "Dra armbågarna mot höften utan att luta långt bak."],
  [["bröststödd high row"], "/demos/chest_supported_high_row.gif", "Håll bröstet i stödet och dra armbågarna snett utåt."],
  [["bröststödd rodd", "bröststödd roddmaskin"], "/demos/chest_supported_machine_row.gif", "Håll bröstet i stödet och avsluta med armbågarna bakom kroppen."],
  [["sittande rodd"], "/demos/seated_machine_row.gif", "Sitt stabilt och dra handtagen mot nedre delen av bröstkorgen."],
  [["enarms hantelrodd"], "/demos/one_arm_row.gif", "Håll ryggen stabil och dra hanteln mot höften."],
  [["hantelpress plan", "bänkpress"], "/demos/bench_press.gif", "Håll skulderbladen stabila och sänk vikten kontrollerat."],
  [["cable cross", "kabel-fly", "kabel fly"], "/demos/cable_fly.gif", "För händerna samman med lätt böjda armbågar och jämn spänning."],
  [["sidolyft"], "/demos/lateral_raise.gif", "Låt armbågen leda och stanna strax under axelhöjd."],
  [["benpress"], "/demos/leg_press.gif", "Håll hela foten i plattan och sänk tills bäckenet vill börja rulla."],
  [["lårcurl"], "/demos/leg_curl.gif", "Håll höften stilla och dra in med baksida lår."],
  [["hip thrust"], "/demos/hip_thrust.gif", "Pressa genom hälarna och stanna när höften är helt sträckt."],
  [["höftabduktion", "abduction"], "/demos/hip_abduction.gif", "Öppna knäna kontrollerat utan att kasta vikten."],
  [["triceps pushdown", "pushdown"], "/demos/triceps_pushdown.gif", "Lås överarmarna vid sidan och sträck armbågen helt."],
  [["cable crunch", "kabel-crunch", "kabel crunch"], "/demos/cable_crunch.gif", "Runda bröstkorgen mot bäckenet utan att dra med armarna."],
];

export function demoForExercise(name: string) {
  const normalized = name.toLocaleLowerCase("sv");
  const match = demos.find(([needles]) => needles.some((needle) => normalized.includes(needle)));
  return match ? { demo: match[1], cue: match[2] } : { demo: "", cue: "Följ maskinens inställningar och arbeta kontrollerat." };
}
