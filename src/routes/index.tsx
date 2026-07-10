import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

// TODO: Replace with your actual Google Form URL once created.
const GOOGLE_FORM_URL = "";

// Event window (IST = UTC+05:30). Aug 8 2026 14:00 IST (2pm) → Aug 9 2026 14:00 IST.
const EVENT_START = new Date("2026-08-08T08:30:00Z").getTime();
const EVENT_END = new Date("2026-08-09T08:30:00Z").getTime();

type Phase = "before" | "live" | "ended";

function getPhase(now: number): Phase {
  if (now < EVENT_START) return "before";
  if (now < EVENT_END) return "live";
  return "ended";
}

function useCountdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function formatDelta(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = s % 60;
  return { days, hours, minutes, seconds };
}

function handleRegister(e: React.MouseEvent, disabled: boolean) {
  if (disabled) {
    e.preventDefault();
    return;
  }
  if (!GOOGLE_FORM_URL) {
    e.preventDefault();
    alert(
      "Registration form link will be shared soon. Please check back later or contact the coordinators."
    );
  }
}

function RegisterButton({
  children,
  className = "neon-btn",
  disabled,
}: {
  children: React.ReactNode;
  className?: string;
  disabled: boolean;
}) {
  if (disabled) {
    return (
      <span
        aria-disabled="true"
        className={`${className} opacity-40 cursor-not-allowed pointer-events-none`}
        title="Registration closed — event has ended"
      >
        {children}
      </span>
    );
  }
  return (
    <a
      href={GOOGLE_FORM_URL || "#"}
      onClick={(e) => handleRegister(e, false)}
      target={GOOGLE_FORM_URL ? "_blank" : undefined}
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

function CountdownDisplay({ phase, target }: { phase: Phase; target: number }) {
  const now = useCountdown();
  if (now === null) {
    // SSR / pre-hydration placeholder
    return (
      <div className="px-5 py-3 rounded-lg neon-border-purple">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          Countdown
        </div>
        <div className="font-display text-xl neon-text-purple">Loading…</div>
      </div>
    );
  }
  if (phase === "ended") {
    return (
      <div className="px-5 py-3 rounded-lg neon-border-pink">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">
          Status
        </div>
        <div className="font-display text-xl neon-text-pink">Registrations Closed</div>
      </div>
    );
  }
  const { days, hours, minutes, seconds } = formatDelta(target - now);
  const label = phase === "before" ? "Starts In" : "Ends In";
  const colorText = phase === "before" ? "neon-text-purple" : "neon-text-green";
  const colorBorder = phase === "before" ? "neon-border-purple" : "neon-border-green";
  return (
    <div className={`px-5 py-3 rounded-lg ${colorBorder}`}>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={`font-display text-xl ${colorText} tabular-nums`}>
        {days}d : {String(hours).padStart(2, "0")}h :{" "}
        {String(minutes).padStart(2, "0")}m : {String(seconds).padStart(2, "0")}s
      </div>
    </div>
  );
}

function BigCountdown({ phase, target }: { phase: Phase; target: number }) {
  const now = useCountdown();
  const label =
    phase === "ended" ? "Event Ended" : phase === "before" ? "Hackathon Starts In" : "Ends In";
  const accent =
    phase === "ended" ? "pink" : phase === "before" ? "yellow" : "green";
  const textCls =
    accent === "pink" ? "neon-text-pink" : accent === "yellow" ? "neon-text-yellow" : "neon-text-green";
  const borderCls =
    accent === "pink" ? "neon-border-pink" : accent === "yellow" ? "neon-border-purple" : "neon-border-green";

  const delta = now === null ? 0 : Math.max(0, target - now);
  const { days, hours, minutes, seconds } = formatDelta(delta);
  const ended = phase === "ended";

  const Cell = ({ v, l }: { v: number | string; l: string }) => (
    <div className="flex flex-col items-center min-w-[62px] sm:min-w-[78px]">
      <div
        className={`font-display font-black text-4xl sm:text-5xl lg:text-6xl ${textCls} tabular-nums animate-neon-pulse`}
      >
        {typeof v === "number" ? String(v).padStart(2, "0") : v}
      </div>
      <div className="text-[10px] sm:text-xs uppercase tracking-[0.3em] text-muted-foreground mt-1">
        {l}
      </div>
    </div>
  );

  return (
    <div
      className={`relative flex-1 max-w-2xl px-5 sm:px-8 py-6 sm:py-7 rounded-3xl ${borderCls} bg-card/40 backdrop-blur-sm text-center overflow-hidden anime-aura`}
    >
      <div
        className="pointer-events-none absolute inset-0 animate-aura-pulse"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, oklch(0.88 0.28 145 / 0.25), transparent 65%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-50 animate-gradient-sweep"
        style={{
          background:
            "linear-gradient(120deg, transparent 0%, oklch(0.85 0.2 200 / 0.25) 50%, transparent 100%)",
          backgroundSize: "200% 100%",
        }}
      />
      <div className="relative">
        <div
          className={`text-[10px] sm:text-xs uppercase tracking-[0.5em] ${textCls} mb-4 animate-flicker`}
        >
          ⏱ {label} ⏱
        </div>
        {ended || now === null ? (
          <div
            className={`font-display font-black text-3xl sm:text-4xl lg:text-5xl ${textCls} animate-neon-pulse`}
          >
            {now === null ? "Loading…" : "Registrations Closed"}
          </div>
        ) : (
          <div className="flex items-end justify-center gap-3 sm:gap-5">
            <Cell v={days} l="Days" />
            <span className={`font-display text-3xl sm:text-4xl ${textCls} pb-3`}>:</span>
            <Cell v={hours} l="Hours" />
            <span className={`font-display text-3xl sm:text-4xl ${textCls} pb-3`}>:</span>
            <Cell v={minutes} l="Mins" />
            <span className={`font-display text-3xl sm:text-4xl ${textCls} pb-3`}>:</span>
            <Cell v={seconds} l="Secs" />
          </div>
        )}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-current opacity-60" />
          <span className="text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
            Aug 8 · 2 PM IST
          </span>
          <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-current opacity-60" />
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nxt-Zen App Challenge — 24hr Coding Hackathon | Aug 8–9, 2026" },
      {
        name: "description",
        content:
          "Nxt-Zen App Challenge: 24-hour coding hackathon on August 8 & 9, 2026. Team of 3, ₹500 fee including meals. Prizes up to ₹20,000.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const now = useCountdown();
  const phase: Phase = now === null ? "before" : getPhase(now);
  const registrationClosed = phase === "ended";
  const countdownTarget = phase === "before" ? EVENT_START : EVENT_END;
  return (
    <div className="min-h-screen grid-bg">
      {/* NAV */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-background/70 border-b border-border">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md neon-border-pink flex items-center justify-center font-display font-bold neon-text-pink">
              NZ
            </div>
            <div className="hidden sm:block">
              <div className="font-display text-lg font-bold neon-text-cyan tracking-wider">
                Nxt-Zen App Challenge
              </div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest">
                Hackathon · 2026
              </div>
            </div>
          </div>
          <RegisterButton disabled={registrationClosed} className="neon-btn text-sm">
            Register
          </RegisterButton>
        </div>
      </header>

      {/* PRESENTED BY + COUNTDOWN */}
      <section className="max-w-7xl mx-auto px-6 pt-10">
        <div className="flex flex-col lg:flex-row items-stretch justify-center gap-6">
          {/* Presented By */}
          <div className="relative flex-1 max-w-2xl px-5 sm:px-10 py-6 sm:py-7 rounded-3xl neon-border-purple bg-card/40 backdrop-blur-sm text-center overflow-hidden anime-aura">
            <div className="pointer-events-none absolute inset-0 opacity-40 animate-gradient-sweep"
              style={{
                background:
                  "linear-gradient(120deg, transparent 0%, oklch(0.72 0.32 340 / 0.3) 25%, oklch(0.85 0.2 200 / 0.3) 50%, oklch(0.88 0.28 145 / 0.3) 75%, transparent 100%)",
                backgroundSize: "200% 100%",
              }}
            />
            <div className="pointer-events-none absolute inset-0 animate-scanline"
              style={{
                background:
                  "linear-gradient(180deg, transparent 45%, oklch(0.85 0.2 200 / 0.3) 50%, transparent 55%)",
                backgroundSize: "100% 300%",
              }}
            />
            <div className="pointer-events-none absolute inset-0 animate-aura-pulse"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, oklch(0.65 0.3 300 / 0.3), transparent 65%)",
              }}
            />
            <div className="relative">
              <div className="text-[10px] sm:text-xs uppercase tracking-[0.5em] neon-text-yellow mb-3 animate-flicker">
                ✦ Presented By ✦
              </div>
              <h2 className="font-display font-black leading-none">
                <span className="block text-3xl sm:text-5xl lg:text-6xl neon-text-cyan animate-neon-pulse">
                  COMPUTER
                </span>
                <span className="block text-3xl sm:text-5xl lg:text-6xl neon-text-green mt-1 animate-neon-pulse-delay">
                  SCIENCE
                </span>
                <span className="block text-xl sm:text-3xl lg:text-4xl neon-text-pink mt-3 tracking-widest animate-flicker-slow">
                  ( DATA SCIENCE )
                </span>
              </h2>
              <div className="mt-3 flex items-center justify-center gap-2">
                <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[var(--neon-purple)]" />
                <span className="text-[10px] uppercase tracking-[0.4em] neon-text-purple">
                  Department
                </span>
                <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[var(--neon-purple)]" />
              </div>
            </div>
          </div>

          {/* Highlighted Countdown */}
          <BigCountdown phase={phase} target={countdownTarget} />
        </div>
      </section>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20">
        <div className="grid lg:grid-cols-[1fr_auto] gap-10 items-start">
          <div>
            <div className="inline-block px-3 py-1 rounded-full neon-border-purple text-xs uppercase tracking-widest mb-6 animate-pulse-glow">
              24 Hour Coding Hackathon
            </div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-black leading-tight">
              <span className="neon-text-pink">Nxt-Zen</span>{" "}
              <span className="neon-text-cyan">App</span>{" "}
              <span className="neon-text-green">Challenge</span>
            </h1>
            <p className="mt-6 text-xl text-muted-foreground max-w-2xl">
              A 24-hour coding hackathon where the next generation of builders ship real apps.
              Bring your ideas. Bring your team. Bring the code.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <div className="px-5 py-3 rounded-lg neon-border-cyan">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Date</div>
                <div className="font-display text-xl neon-text-cyan">Aug 8 & 9, 2026</div>
              </div>
              <div className="px-5 py-3 rounded-lg neon-border-green">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Team Size</div>
                <div className="font-display text-xl neon-text-green">3 Members (Mandatory)</div>
              </div>
              <div className="px-5 py-3 rounded-lg neon-border-pink">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Team Fee</div>
                <div className="font-display text-xl neon-text-pink">₹500</div>
                <div className="text-[10px] text-muted-foreground">Incl. Snacks, Dinner & Breakfast</div>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-stretch gap-4">
              <CountdownDisplay phase={phase} target={countdownTarget} />
              <RegisterButton disabled={registrationClosed} className="neon-btn inline-block">
                Register Your Team →
              </RegisterButton>
            </div>
          </div>

          {/* Side badge */}
          <aside className="hidden lg:flex flex-col items-center justify-center p-6 rounded-2xl neon-border-purple bg-card/40 min-w-[220px]">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Event</div>
            <div className="mt-2 font-display text-2xl text-center neon-text-purple leading-tight">
              Nxt-Zen<br/>App<br/>Challenge
            </div>
            <div className="mt-4 h-px w-full bg-border" />
            <div className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">Duration</div>
            <div className="mt-1 text-sm font-semibold text-center neon-text-cyan">24 Hours</div>
          </aside>
        </div>
      </section>

      {/* PRIZES */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="font-display text-4xl font-black text-center mb-2">
          <span className="neon-text-yellow">Prize Pool</span>
        </h2>
        <p className="text-center text-muted-foreground mb-12 uppercase tracking-widest text-sm">
          Total worth ₹35,000
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          <PrizeCard place="1st" amount="₹20,000" color="yellow" featured />
          <PrizeCard place="2nd" amount="₹10,000" color="cyan" />
          <PrizeCard place="3rd" amount="₹5,000" color="pink" />
        </div>
      </section>

      {/* REGISTRATION DETAILS */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl neon-border-cyan bg-card/40">
            <h3 className="font-display text-2xl neon-text-cyan mb-4">Registration</h3>
            <p className="text-muted-foreground mb-6">
              Fill out the official Google Form. One submission per team — once registered, entries
              cannot be edited. Duplicate teams will be rejected automatically.
            </p>
            <ul className="space-y-2 text-sm">
              <li>• Team Name</li>
              <li>• College Name</li>
              <li>• Team Members' Names</li>
              <li>• Roll Numbers / IDs</li>
              <li>• Team Lead Contact Number</li>
              <li>• Payment (via QR) + Transaction ID</li>
              <li>• Screenshot of Payment</li>
            </ul>
            <RegisterButton disabled={registrationClosed} className="neon-btn inline-block mt-6">
              Open Registration Form
            </RegisterButton>
          </div>

          <div className="p-8 rounded-2xl neon-border-green bg-card/40">
            <h3 className="font-display text-2xl neon-text-green mb-4">Rules & Info</h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <span className="text-foreground font-semibold">Duration:</span> 24 hours,
                August 8 & 9, 2026
              </li>
              <li>
                <span className="text-foreground font-semibold">Team Size:</span> Exactly 3 members
                — no exceptions
              </li>
              <li>
                <span className="text-foreground font-semibold">Fee:</span> ₹500 per team, includes
                snacks, dinner & breakfast
              </li>
              <li>
                <span className="text-foreground font-semibold">Submission:</span> Registrations are
                final. No edits after submit.
              </li>
              <li>
                <span className="text-foreground font-semibold">Payment:</span> Scan the QR shown in
                the form and upload transaction ID + screenshot.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* COORDINATORS */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="font-display text-3xl font-black text-center mb-12">
          <span className="neon-text-purple">Coordinators</span>
        </h2>

        <div className="mb-10">
          <h3 className="font-display text-xl neon-text-cyan text-center mb-6 uppercase tracking-widest">
            Faculty Coordinators
          </h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              "Lahari Chowdary Sankranti",
              "M. Siva Santosh",
              "B. Vasu Devarao",
            ].map((n) => (
              <div key={n} className="p-5 rounded-xl neon-border-cyan bg-card/40 text-center">
                <div className="font-display text-lg neon-text-cyan">{n}</div>
                <div className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">
                  Faculty
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-xl neon-text-pink text-center mb-6 uppercase tracking-widest">
            Student Coordinators
          </h3>
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {["D. Tarun Kumar", "B. Bhavitha"].map((n) => (
              <div key={n} className="p-5 rounded-xl neon-border-pink bg-card/40 text-center">
                <div className="font-display text-lg neon-text-pink">{n}</div>
                <div className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">
                  Student Lead
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="font-display text-4xl sm:text-5xl font-black mb-4">
          <span className="neon-text-green">Ready to build?</span>
        </h2>
        <p className="text-muted-foreground mb-8 text-lg">
          Registrations close soon. Lock in your team of 3 now.
        </p>
        <RegisterButton disabled={registrationClosed} className="neon-btn text-lg">
          Register Now
        </RegisterButton>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-border mt-10">
        <div className="max-w-7xl mx-auto px-6 py-8 text-center text-sm text-muted-foreground">
          <div className="font-display neon-text-cyan text-base mb-2">
            Nxt-Zen App Challenge
          </div>
          © 2026 Nxt-Zen App Challenge. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function PrizeCard({
  place,
  amount,
  color,
  featured,
}: {
  place: string;
  amount: string;
  color: "yellow" | "cyan" | "pink";
  featured?: boolean;
}) {
  const border =
    color === "yellow"
      ? "neon-border-purple"
      : color === "cyan"
      ? "neon-border-cyan"
      : "neon-border-pink";
  const text =
    color === "yellow"
      ? "neon-text-yellow"
      : color === "cyan"
      ? "neon-text-cyan"
      : "neon-text-pink";
  return (
    <div
      className={`p-8 rounded-2xl bg-card/40 text-center ${border} ${
        featured ? "md:scale-110 md:-translate-y-2" : ""
      }`}
    >
      <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
        {featured ? "Winner" : place + " Place"}
      </div>
      <div className={`font-display text-3xl mt-2 ${text}`}>{place}</div>
      <div className={`font-display text-5xl font-black mt-4 ${text}`}>{amount}</div>
      {featured && (
        <div className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">
          🏆 Champion Team
        </div>
      )}
    </div>
  );
}
