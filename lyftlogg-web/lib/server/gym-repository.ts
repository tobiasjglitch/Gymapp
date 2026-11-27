import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Profile,
  ProgramExercise,
  SaveWorkoutInput,
  WorkoutSummary,
} from "@/lib/types";

const DAY_NAMES = new Set(["Pass 1", "Pass 2", "Pass 3", "Pass 4"]);

function requiredEnvironment(name: "SUPABASE_URL" | "SUPABASE_SERVICE_ROLE_KEY") {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Server configuration is missing ${name}.`);
  return value;
}

let adminClient: SupabaseClient | null = null;

function supabaseAdmin() {
  if (!adminClient) {
    adminClient = createClient(
      requiredEnvironment("SUPABASE_URL"),
      requiredEnvironment("SUPABASE_SERVICE_ROLE_KEY"),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  }
  return adminClient;
}

function assertNoError(error: { message: string } | null, operation: string) {
  if (error) throw new Error(`${operation}: ${error.message}`);
}

export async function listProfiles(): Promise<Profile[]> {
  const { data, error } = await supabaseAdmin()
    .from("profiles")
    .select("id,name")
    .order("id");
  assertNoError(error, "Could not load profiles");
  return (data ?? []).map((row) => ({ id: Number(row.id), name: String(row.name) }));
}

export async function profileForAuthUser(authUserId: string): Promise<Profile | null> {
  const { data, error } = await supabaseAdmin()
    .from("profiles")
    .select("id,name")
    .eq("auth_user_id", authUserId)
    .maybeSingle();
  assertNoError(error, "Could not resolve profile access");
  return data ? { id: Number(data.id), name: String(data.name) } : null;
}

export async function listProgram(profileId: number, dayName: string): Promise<ProgramExercise[]> {
  if (!Number.isInteger(profileId) || profileId < 1) throw new Error("Invalid profile.");
  if (!DAY_NAMES.has(dayName)) throw new Error("Invalid training day.");

  const { data, error } = await supabaseAdmin()
    .from("program_exercises")
    .select("id,exercise_id,day_name,sort_order,sets,rep_min,rep_max,start_weight_kg,start_reps,weight_step_kg,exercises(name)")
    .eq("profile_id", profileId)
    .eq("day_name", dayName)
    .eq("active", true)
    .order("sort_order");
  assertNoError(error, "Could not load program");

  return (data ?? []).map((row) => {
    const exercise = Array.isArray(row.exercises) ? row.exercises[0] : row.exercises;
    return {
      id: Number(row.id),
      exerciseId: Number(row.exercise_id),
      name: String(exercise?.name ?? "Okänd övning"),
      dayName: String(row.day_name),
      sortOrder: Number(row.sort_order),
      sets: Number(row.sets),
      repMin: Number(row.rep_min),
      repMax: Number(row.rep_max),
      startWeightKg: row.start_weight_kg === null ? null : Number(row.start_weight_kg),
      startReps: Array.isArray(row.start_reps) ? row.start_reps.map(Number) : [],
      weightStepKg: Number(row.weight_step_kg ?? 2.5),
    };
  });
}

export async function recentWorkouts(profileId: number, limit = 20): Promise<WorkoutSummary[]> {
  const safeLimit = Math.min(Math.max(Math.floor(limit), 1), 50);
  const { data, error } = await supabaseAdmin()
    .from("workouts")
    .select("id,workout_date,day_name,notes")
    .eq("profile_id", profileId)
    .order("workout_date", { ascending: false })
    .order("id", { ascending: false })
    .limit(safeLimit);
  assertNoError(error, "Could not load workout history");
  return (data ?? []).map((row) => ({
    id: Number(row.id),
    workoutDate: String(row.workout_date),
    dayName: String(row.day_name),
    notes: String(row.notes ?? ""),
  }));
}

function validateWorkout(input: SaveWorkoutInput) {
  if (!Number.isInteger(input.profileId) || input.profileId < 1) throw new Error("Invalid profile.");
  if (!DAY_NAMES.has(input.dayName)) throw new Error("Invalid training day.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.workoutDate)) throw new Error("Invalid workout date.");
  if (input.clientToken.length < 16) throw new Error("Invalid save token.");
  if (!input.sets.length) throw new Error("At least one completed set is required.");
  for (const set of input.sets) {
    if (!Number.isInteger(set.exerciseId) || set.exerciseId < 1) throw new Error("Invalid exercise.");
    if (!Number.isInteger(set.setNo) || set.setNo < 1) throw new Error("Invalid set number.");
    if (!Number.isInteger(set.reps) || set.reps < 0 || set.reps > 100) throw new Error("Invalid repetitions.");
    if (!Number.isFinite(set.weightKg) || set.weightKg < 0 || set.weightKg > 1000) throw new Error("Invalid weight.");
  }
}

export async function saveWorkout(input: SaveWorkoutInput): Promise<number> {
  validateWorkout(input);
  const sets = input.sets.map((set) => ({
    exercise_id: set.exerciseId,
    set_no: set.setNo,
    reps: set.reps,
    weight_kg: set.weightKg,
    is_pr: set.isPr,
  }));
  const { data, error } = await supabaseAdmin().rpc("save_workout_atomic", {
    p_profile_id: input.profileId,
    p_workout_date: input.workoutDate,
    p_day_name: input.dayName,
    p_notes: input.notes.trim().slice(0, 500),
    p_sets: sets,
    p_client_token: input.clientToken,
  });
  assertNoError(error, "Could not save workout");
  const workoutId = Number(data);
  if (!Number.isInteger(workoutId) || workoutId < 1) throw new Error("The database did not confirm the save.");
  return workoutId;
}
