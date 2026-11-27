import { NextResponse } from "next/server";
import { authenticatedProfile } from "@/lib/server/auth";
import { apiError } from "@/lib/server/http";
import { recentWorkouts } from "@/lib/server/gym-repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const profile = await authenticatedProfile(request);
    return NextResponse.json({ workouts: await recentWorkouts(profile.id) });
  } catch (error) {
    return apiError(error);
  }
}
