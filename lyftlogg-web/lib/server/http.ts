import { NextResponse } from "next/server";
import { AuthenticationError } from "@/lib/server/auth";

export function apiError(error: unknown) {
  if (error instanceof AuthenticationError) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
  console.error(error);
  return NextResponse.json(
    { error: "Något gick fel på servern. Ditt utkast ligger kvar." },
    { status: 500 },
  );
}
