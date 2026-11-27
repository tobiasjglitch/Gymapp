import { NextResponse } from "next/server";
import { authenticatedProfile } from "@/lib/server/auth";
import { apiError } from "@/lib/server/http";
import { saveWorkout } from "@/lib/server/gym-repository";
import type { SaveWorkoutInput } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const profile = await authenticatedProfile(request);
    const body = (await request.json()) as Omit<SaveWorkoutInput, "profileId">;
    const workoutId = await saveWorkout({ ...body, profileId: profile.id });
    return NextResponse.json({ workoutId }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
