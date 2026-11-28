"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "../api";
import { useAuth, type RegisterPayload } from "../auth";
import { useRouter as useAppRouter } from "../router";
import type { Route } from "../router";
import { Spinner } from "./common";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BrandMark } from "../shell";
import { CategoryIcon } from "../ui-bits";
import { cn } from "@/lib/utils";
import { BadgeCheck, Banknote, HandCoins, Loader2, Star, Wrench } from "lucide-react";

export function AuthView({
  mode,
  redirectTo,
}: {
  mode: "login" | "register";
  redirectTo?: Route;
}) {
  return mode === "login" ? <LoginView redirectTo={redirectTo} /> : <RegisterView />;
}

function homeFor(role: string): string {
  if (role === "admin") return "/admin";
  if (role === "provider") return "/dashboard";
  return "/search";
}

function redirectAfterLogin(navigate: (to: string, opts?: { replace?: boolean }) => void, role: string, redirectTo?: Route) {
  if (redirectTo) {
    if (redirectTo.name === "chat") return navigate(`/chat/${redirectTo.id}`, { replace: true });
    if (redirectTo.name === "dashboard") return navigate("/dashboard", { replace: true });
    if (redirectTo.name === "profile") return navigate("/profile", { replace: true });
    if (redirectTo.name === "admin") return navigate("/admin", { replace: true });
  }
  navigate(homeFor(role), { replace: true });
}

/* ---------------- Login ---------------- */

function LoginView({ redirectTo }: { redirectTo?: Route }) {
  const { login } = useAuth();
  const { navigate } = useAppRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
      redirectAfterLogin(navigate, user.role, redirectTo);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">Log in to book services or manage your jobs.</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="lg-email">Email</Label>
          <Input
            id="lg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lg-pass">Password</Label>
          <Input
            id="lg-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            required
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" disabled={busy} className="w-full bg-amber-500 text-amber-950 hover:bg-amber-600">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Log in
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to HomeCrew?{" "}
        <a href="#/register" className="font-semibold text-primary hover:underline">
          Create an account
        </a>
      </p>
    </AuthLayout>
  );
}

/* ---------------- Register ---------------- */

function RegisterView() {
  const { register } = useAuth();
  const { navigate } = useAppRouter();
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    categoryId: "",
    experienceYears: "",
    hourlyRate: "",
    area: "",
    bio: "",
  });
  const [busy, setBusy] = useState(false);

  const { data: cats } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get<{ categories: { id: number; name: string; nameBn: string }[] }>("/api/categories"),
    staleTime: 300_000,
  });

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload: RegisterPayload = { role, ...form };
      const user = await register(payload);
      toast.success(`Account created. Welcome to HomeCrew, ${user.name.split(" ")[0]}!`);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-bold tracking-tight">Create account</h1>
      <p className="mt-1 text-sm text-muted-foreground">It only takes a minute.</p>

      <div className="mt-5 grid grid-cols-2 gap-2" role="tablist" aria-label="Account type">
        {(
          [
            { key: "customer", label: "Customer", icon: <BadgeCheck className="h-4 w-4" /> },
            { key: "provider", label: "Service Provider", icon: <Wrench className="h-4 w-4" /> },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={role === t.key}
            onClick={() => setRole(t.key)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors",
              role === t.key
                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                : "bg-card text-muted-foreground hover:border-primary/40"
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="rg-name">Full name</Label>
          <Input id="rg-name" value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={100} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rg-email">Email</Label>
          <Input
            id="rg-email"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            maxLength={150}
            required
            autoComplete="email"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="rg-phone">Phone number</Label>
          <Input
            id="rg-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="01XXXXXXXXX"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="rg-pass">Password</Label>
            <Input
              id="rg-pass"
              type="password"
              value={form.password}
              onChange={(e) => set("password", e.target.value)}
              placeholder="Min. 8 characters"
              minLength={8}
              required
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rg-confirm">Confirm password</Label>
            <Input
              id="rg-confirm"
              type="password"
              value={form.confirm}
              onChange={(e) => set("confirm", e.target.value)}
              minLength={8}
              required
              autoComplete="new-password"
            />
          </div>
        </div>

        {role === "provider" && (
          <div className="space-y-4 rounded-lg border bg-secondary/40 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="rg-cat">Service category</Label>
              <select
                id="rg-cat"
                value={form.categoryId}
                onChange={(e) => set("categoryId", e.target.value)}
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Choose a category</option>
                {(cats?.categories || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.nameBn ? `· ${c.nameBn}` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="rg-exp">Experience (years)</Label>
                <Input
                  id="rg-exp"
                  type="number"
                  min={0}
                  max={60}
                  value={form.experienceYears}
                  onChange={(e) => set("experienceYears", e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rg-rate">Hourly rate (৳)</Label>
                <Input
                  id="rg-rate"
                  type="number"
                  min={1}
                  step={1}
                  value={form.hourlyRate}
                  onChange={(e) => set("hourlyRate", e.target.value)}
                  placeholder="e.g. 400"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rg-area">Area you work in</Label>
              <Input
                id="rg-area"
                value={form.area}
                onChange={(e) => set("area", e.target.value)}
                placeholder="e.g. Sonadanga"
                maxLength={100}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rg-bio">Short bio (optional)</Label>
              <Textarea
                id="rg-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => set("bio", e.target.value)}
                placeholder="Tell customers about your skills"
                maxLength={1000}
              />
            </div>
          </div>
        )}

        <Button type="submit" disabled={busy} className="w-full bg-amber-500 text-amber-950 hover:bg-amber-600">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Create account
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <a href="#/login" className="font-semibold text-primary hover:underline">
          Log in
        </a>
      </p>
    </AuthLayout>
  );
}

/* ---------------- Shared layout ---------------- */

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="hero-mesh relative min-h-[calc(100vh-4rem)] overflow-hidden">
      <div className="hero-blob left-[4%] top-16 h-56 w-56 bg-[oklch(0.8_0.14_150)]" aria-hidden="true" />
      <div className="hero-blob hero-blob-2 right-[6%] bottom-10 h-64 w-64 bg-[oklch(0.85_0.12_100)]" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-4 py-10 lg:grid-cols-2 lg:py-16">
        <div className="hidden lg:block">
          <BrandMark size="lg" />
          <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight">
            Join as a customer or{" "}
            <span className="brand-gradient-text">as a provider</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            Customers find help in minutes. Providers get new jobs, set their own rate and build a reputation with
            reviews. No approval needed — sign up and start.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { icon: <HandCoins className="h-4 w-4" />, text: "Set your own hourly rate in ৳" },
              { icon: <Star className="h-4 w-4" />, text: "Build reputation with customer reviews" },
              { icon: <BadgeCheck className="h-4 w-4" />, text: "Chat and agree prices directly — no commission" },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-sm">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-linear-to-br from-primary to-teal-700 text-white shadow-sm">
                  {f.icon}
                </span>
                {f.text}
              </div>
            ))}
          </div>
          <div className="float-y mt-10 inline-flex items-center gap-3 rounded-2xl border bg-card/90 px-4 py-3 shadow-lg shadow-primary/10 backdrop-blur-sm">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-linear-to-br from-violet-400 to-purple-600 text-white shadow-md">
              <Banknote className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-bold">No advance payment</div>
              <div className="text-xs text-muted-foreground">Pay by cash, bKash or Nagad after the work is done</div>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            {["Electrician", "Plumber", "AC Servicing", "Cleaning"].map((n) => (
              <span
                key={n}
                className="grid h-10 w-10 place-items-center rounded-xl border bg-card text-primary shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
              >
                <CategoryIcon name={n} />
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border bg-card/95 p-6 shadow-2xl shadow-primary/15 backdrop-blur-sm sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
