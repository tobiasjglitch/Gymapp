export type Profile = {
  id: number;
  name: string;
};

export type ProgramExercise = {
  id: number;
  exerciseId: number;
  name: string;
  dayName: string;
  sortOrder: number;
  sets: number;
  repMin: number;
  repMax: number;
  startWeightKg: number | null;
  startReps: number[];
  weightStepKg: number;
};

export type WorkoutSetInput = {
  exerciseId: number;
  setNo: number;
  reps: number;
  weightKg: number;
  isPr: boolean;
};

export type SaveWorkoutInput = {
  profileId: number;
  workoutDate: string;
  dayName: string;
  notes: string;
  sets: WorkoutSetInput[];
  clientToken: string;
};

export type WorkoutSummary = {
  id: number;
  workoutDate: string;
  dayName: string;
  notes: string;
};
