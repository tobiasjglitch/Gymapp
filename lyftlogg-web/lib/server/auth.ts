import "server-only";

import { createClient } from "@supabase/supabase-js";
import { profileForAuthUser } from "@/lib/server/gym-repository";
import type { Profile } from "@/lib/types";

export class AuthenticationError extends Error {}

function bearerToken(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  const [scheme, token] = authorization.split(" ");
  if (scheme.toLowerCase() !== "bearer" || !token) {
    throw new AuthenticationError("Du behöver logga in.");
  }
  return token;
}

export async function authenticatedProfile(request: Request): Promise<Profile> {
  const url = process.env.SUPABASE_URL?.trim();
  const anonKey = process.env.SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) throw new Error("Authentication is not configured.");

  const authClient = createClient(url, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await authClient.auth.getUser(bearerToken(request));
  if (error || !data.user) throw new AuthenticationError("Din inloggning har gått ut.");

  const profile = await profileForAuthUser(data.user.id);
  if (!profile) throw new AuthenticationError("Kontot saknar en Lyftlogg-profil.");
  return profile;
}
