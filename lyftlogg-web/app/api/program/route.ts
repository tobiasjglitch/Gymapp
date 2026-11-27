import { NextResponse } from "next/server";
import { authenticatedProfile } from "@/lib/server/auth";
import { apiError } from "@/lib/server/http";
import { listProgram } from "@/lib/server/gym-repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const profile = await authenticatedProfile(request);
    const dayName = new URL(request.url).searchParams.get("day") ?? "Pass 1";
    const exercises = await listProgram(profile.id, dayName);
    return NextResponse.json({ profile, dayName, exercises });
  } catch (error) {
    return apiError(error);
  }
}
