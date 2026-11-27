"use client";

import { Dumbbell, LoaderCircle, LogIn } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import type { Profile } from "@/lib/types";
import { WorkoutApp } from "@/components/workout-app";

type GateState = "loading" | "signed-out" | "email-sent" | "ready" | "error";

export function AuthGate() {
  const [state, setState] = useState<GateState>("loading");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accessToken, setAccessToken] = useState("");

  useEffect(() => {
    const supabase = supabaseBrowser();
    if (!supabase) {
      setMessage("Den nya appens testmiljö är inte ansluten ännu.");
      setState("error");
      return;
    }

    async function loadProfile(accessToken?: string) {
      if (!accessToken) {
        setState("signed-out");
        return;
      }
      const response = await fetch("/api/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      const payload = await response.json();
      if (!response.ok) {
        setMessage(payload.error ?? "Kontot kunde inte öppnas.");
        setState("error");
        return;
      }
      setProfile(payload.profile);
      setAccessToken(accessToken);
      setState("ready");
    }

    supabase.auth.getSession().then(({ data }) => loadProfile(data.session?.access_token));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadProfile(session?.access_token);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    const supabase = supabaseBrowser();
    if (!supabase) return;
    setState("loading");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) {
      setMessage("Inloggningslänken kunde inte skickas. Försök igen.");
      setState("error");
      return;
    }
    setState("email-sent");
  }

  if (state === "ready" && profile) return <WorkoutApp profileName={profile.name} accessToken={accessToken} />;

  return (
    <main className="auth-screen">
      <section className="auth-panel">
        <span className="auth-mark"><Dumbbell size={28} /></span>
        <p className="eyebrow">Lyftlogg</p>
        <h1>{state === "email-sent" ? "Kolla mejlen" : "Träningen börjar här."}</h1>
        {state === "email-sent" ? (
          <p>Vi har skickat en säker engångslänk till <strong>{email}</strong>.</p>
        ) : state === "loading" ? (
          <div className="auth-loading"><LoaderCircle className="spin" size={24} /> Öppnar din profil</div>
        ) : (
          <>
            <p>Logga in med mejl. Inget lösenord att glömma och ingen gemensam PIN.</p>
            <form onSubmit={signIn}>
              <label htmlFor="email">Mejladress</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="namn@exempel.se" />
              <button type="submit"><LogIn size={18} /> Skicka inloggningslänk</button>
            </form>
            {message && <p className="auth-error">{message}</p>}
          </>
        )}
      </section>
    </main>
  );
}
