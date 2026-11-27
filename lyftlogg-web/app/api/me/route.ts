import { NextResponse } from "next/server";
import { authenticatedProfile } from "@/lib/server/auth";
import { apiError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    return NextResponse.json({ profile: await authenticatedProfile(request) });
  } catch (error) {
    return apiError(error);
  }
}
