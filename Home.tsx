"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { useRouter as useAppRouter } from "../router";
import type { HomeData } from "@/lib/types";
import { CategoryIcon, Stars } from "../ui-bits";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Banknote as BanknoteIcon,
  HandCoins,
  MessagesSquare,
  Search,
  ShieldCheck,
  Star,
  Users,
  Zap,
  Droplets,
  Wind,
  Sparkles,
  ClipboardList,
  Handshake,
} from "lucide-react";

/* ---------------- Count-up hook ---------------- */

function useCountUp(target: number | null | undefined, decimals = false, duration = 1100) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (target == null) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(decimals ? target * eased : Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setVal(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, decimals, duration]);
  return val;
}

/* ---------------- Category gradients ---------------- */

const CAT_GRADIENTS: Record<string, string> = {
  Electrician: "from-amber-400 to-orange-500",
  Plumber: "from-sky-400 to-blue-600",
  "AC Servicing": "from-cyan-400 to-teal-500",
  Cleaning: "from-violet-400 to-purple-500",
  Painting: "from-rose-400 to-pink-500",
  "Appliance Repair": "from-slate-400 to-slate-600",
  Carpenter: "from-lime-400 to-green-600",
  "Mobile & Laptop": "from-indigo-400 to-violet-500",
};

const HERO_CHIPS = [
  { label: "Fan not working", icon: Zap },
  { label: "Leaking tap", icon: Droplets },
  { label: "AC servicing", icon: Wind },
  { label: "Deep cleaning", icon: Sparkles },
];

export function HomeView() {
  const { navigate } = useAppRouter();
  const [q, setQ] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["home"],
    queryFn: () => api.get<HomeData>("/api/home"),
  });

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search");
  }

  return (
    <>
      {/* ================= Hero ================= */}
      <section className="hero-mesh relative overflow-hidden">
        {/* decorative blobs */}
        <div className="hero-blob left-[8%] top-24 h-56 w-56 bg-[oklch(0.8_0.14_150)]" aria-hidden="true" />
        <div className="hero-blob hero-blob-2 right-[4%] top-10 h-64 w-64 bg-[oklch(0.85_0.12_100)]" aria-hidden="true" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:pb-28 lg:pt-24">
          <div>
            <h1 className="rise-in text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-[3.8rem]">
              Any job at home,
              <br />
              <span className="brand-gradient-text">a trusted hand away</span>
            </h1>
            <p className="lang-bn rise-in-d2 mt-5 max-w-xl text-lg font-medium leading-relaxed text-foreground/85">
              ঘরের যেকোনো কাজ, বিশ্বস্ত হাতে সমাধান।
            </p>
            <p className="rise-in-d2 mt-1.5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              From wiring to plumbing — find rated providers near you in Khulna, talk to them directly, agree on a
              price together, then book. No advance payment.
            </p>

            <form
              onSubmit={submitSearch}
              className="rise-in-d3 search-glow mt-8 flex w-full max-w-xl items-center gap-2 rounded-[22px] border bg-card p-2.5 shadow-xl shadow-primary/10 transition-all duration-300"
            >
              <Search className="ml-2.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="What's the problem? e.g. fan not working, leaking tap"
                aria-label="Describe your problem"
                className="h-12 w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <Button type="submit" className="h-12 shrink-0 gap-1.5 rounded-2xl px-6 text-[15px] font-semibold">
                Search
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="rise-in-d4 mt-3.5 flex flex-wrap gap-2">
              {HERO_CHIPS.map((c) => (
                <button
                  key={c.label}
                  onClick={() => navigate(`/search?q=${encodeURIComponent(c.label)}`)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/70 px-3.5 py-2 text-[13px] font-medium text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary hover:shadow-sm"
                >
                  <c.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {c.label}
                </button>
              ))}
            </div>

            <div className="rise-in-d4 mt-7 flex flex-wrap items-center gap-x-3 gap-y-2.5">
              {[
                { icon: <ShieldCheck className="h-4 w-4" />, label: "Rated local providers" },
                { icon: <HandCoins className="h-4 w-4" />, label: "Negotiate your own price" },
                { icon: <Banknote className="h-4 w-4" />, label: "Pay after the work" },
              ].map((t) => (
                <span
                  key={t.label}
                  className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3.5 py-2 text-[13px] font-medium text-muted-foreground shadow-sm"
                >
                  <span className="text-primary">{t.icon}</span>
                  {t.label}
                </span>
              ))}
            </div>
          </div>

          {/* Floating cards */}
          <div className="relative hidden lg:block">
            <div className="float-y absolute right-0 top-0 w-[22.5rem] rounded-[26px] border bg-card/90 p-5 shadow-xl shadow-primary/10 backdrop-blur-sm">
              {isLoading ? (
                <div className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ) : data?.topProvider ? (
                <button
                  onClick={() => navigate(`/provider/${data.topProvider!.id}`)}
                  className="group flex w-full items-center gap-3 text-left"
                >
                  <span className="avatar-ring shrink-0">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-primary/10 text-primary">
                      <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-bold">
                      <span className="truncate">{data.topProvider.name}</span>
                      <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Top rated" />
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {data.topProvider.category} · {data.topProvider.area}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Stars rating={data.topProvider.avgRating} size="h-3 w-3" />
                      {data.topProvider.avgRating} · {data.topProvider.reviewCount} reviews
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </button>
              ) : (
                <>
                  <span className="block text-sm font-bold">Your next provider is here</span>
                  <span className="text-xs text-muted-foreground">Browse rated providers near you</span>
                </>
              )}
            </div>

            <div className="float-y-slow absolute bottom-4 right-8 w-[25rem] rounded-[26px] border bg-card/90 p-6 shadow-xl shadow-primary/10 backdrop-blur-sm">
              {data?.latestReview ? (
                <>
                  <Stars rating={5} />
                  <p className="mt-2 text-sm leading-relaxed text-foreground/90">&ldquo;{data.latestReview.comment}&rdquo;</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    — {data.latestReview.customerName}, HomeCrew customer
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Book a provider, chat, agree on a price, done.</p>
              )}
            </div>

            <div className="absolute -left-2 top-[54%] rounded-2xl border bg-card/90 px-4 py-3 shadow-lg backdrop-blur-sm">
              <div className="text-xs font-medium text-muted-foreground">Price negotiation</div>
              <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                <MessagesSquare className="h-4 w-4 text-primary" /> Built into every booking
              </div>
            </div>

            {/* accent ring decoration */}
            <div
              className="absolute -left-10 bottom-16 h-28 w-28 rounded-full border-2 border-dashed border-primary/25"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* ================= Categories ================= */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Services</span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">What do you need done?</h2>
            <p className="mt-1.5 text-muted-foreground">
              <span className="lang-bn font-medium text-foreground/75">কোন কাজটা করাতে চান?</span> Pick a category to
              see providers in your area.
            </p>
          </div>
          <Button variant="ghost" onClick={() => navigate("/search")} className="hidden shrink-0 sm:inline-flex">
            Browse all <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
            : data?.categories.map((c, i) => {
                const grad = CAT_GRADIENTS[c.name] || "from-primary to-teal-600";
                return (
                  <button
                    key={c.id}
                    onClick={() => navigate(`/search?category=${c.id}`)}
                    className={`card-lift group relative overflow-hidden rounded-2xl border bg-card p-5 text-left shadow-sm rise-in`}
                    style={{ animationDelay: `${i * 45}ms` }}
                  >
                    <div
                      className={`absolute -right-6 -top-6 h-16 w-16 rounded-full bg-linear-to-br ${grad} opacity-10 transition-transform duration-300 group-hover:scale-[2.2]`}
                      aria-hidden="true"
                    />
                    <div
                      className={`grid h-12 w-12 place-items-center rounded-[14px] bg-linear-to-br ${grad} text-white shadow-md transition-transform duration-300 group-hover:scale-105`}
                    >
                      <CategoryIcon name={c.name} className="h-5 w-5" />
                    </div>
                    <div className="mt-3.5 text-[15px] font-bold">{c.name}</div>
                    <div className="lang-bn mt-0.5 text-[13px] text-muted-foreground">{c.nameBn}</div>
                    <div className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[11px] font-bold text-secondary-foreground">
                      {c.providerCount} provider{c.providerCount === 1 ? "" : "s"}
                    </div>
                    <ArrowRight className="absolute bottom-4 right-4 h-4 w-4 translate-x-1 text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </button>
                );
              })}
        </div>
      </section>

      {/* ================= How it works ================= */}
      <section id="how" className="border-y bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-14">
          <div className="mb-9 text-center">
            <span className="eyebrow">Simple process</span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">How it works</h2>
            <p className="mt-1 text-muted-foreground">Four simple steps from problem to solved.</p>
          </div>
          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* connector line */}
            <div
              className="absolute left-[12%] right-[12%] top-10 hidden border-t-2 border-dashed border-primary/25 lg:block"
              aria-hidden="true"
            />
            {[
              {
                num: 1,
                icon: <Search className="h-5 w-5" />,
                title: "Pick a service",
                body: "Choose a category, or type the problem and search for it.",
              },
              {
                num: 2,
                icon: <ClipboardList className="h-5 w-5" />,
                title: "Send a request",
                body: "Choose a provider, set a date and time, and describe the job.",
              },
              {
                num: 3,
                icon: <Handshake className="h-5 w-5" />,
                title: "Agree on a price",
                body: "Chat with the provider and send price offers until you both accept.",
              },
              {
                num: 4,
                icon: <BanknoteIcon className="h-5 w-5" />,
                title: "Pay & rate the job",
                body: "When the work is done, pay in cash or bKash and leave a review.",
              },
            ].map((s, i) => (
              <div
                key={s.num}
                className="card-lift relative rounded-2xl border bg-card p-6 shadow-sm rise-in"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="relative inline-grid">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-linear-to-br from-primary to-teal-700 font-bold text-primary-foreground shadow-md shadow-primary/30">
                    {s.icon}
                  </div>
                  <div className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border-2 border-card bg-amber-400 text-[10px] font-extrabold text-amber-950">
                    {s.num}
                  </div>
                </div>
                <h3 className="mt-3.5 font-semibold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= Stats ================= */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="panel-green relative overflow-hidden rounded-3xl px-6 py-10 text-white shadow-2xl shadow-primary/20 sm:px-10">
          <div className="pattern-dots absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="relative grid gap-8 text-center sm:grid-cols-3">
            <StatBlock
              num={isLoading ? null : data?.stats.providers ?? 0}
              label="Verified service providers"
              icon={<Users className="h-6 w-6" />}
            />
            <StatBlock
              num={isLoading ? null : data?.stats.completed ?? 0}
              label="Bookings completed"
              icon={<BadgeCheck className="h-6 w-6" />}
            />
            <StatBlock
              num={isLoading ? null : data?.stats.avgRating != null ? Number(data.stats.avgRating.toFixed(1)) : null}
              label="Average rating from customers"
              icon={<Star className="h-6 w-6" />}
              decimal
            />
          </div>
        </div>
      </section>

      {/* ================= Why HomeCrew ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="mb-8 text-center">
          <span className="eyebrow">Why HomeCrew</span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Built for how Khulna actually works</h2>
          <p className="mx-auto mt-1 max-w-2xl text-muted-foreground">
            No hidden fees, no advance payment, no call center run-around — just you and the provider, agreeing on a
            fair price.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <ShieldCheck className="h-5 w-5" />,
              grad: "from-emerald-400 to-teal-600",
              title: "Rated & reviewed",
              body: "Every provider builds a public reputation through real customer reviews.",
            },
            {
              icon: <MessagesSquare className="h-5 w-5" />,
              grad: "from-sky-400 to-blue-600",
              title: "Direct chat, no middleman",
              body: "Message the provider inside the app and decide details together.",
            },
            {
              icon: <HandCoins className="h-5 w-5" />,
              grad: "from-amber-400 to-orange-500",
              title: "You set the price",
              body: "Providers send offers, you accept the one that fits your budget.",
            },
            {
              icon: <Banknote className="h-5 w-5" />,
              grad: "from-violet-400 to-purple-600",
              title: "Pay after the work",
              body: "Cash, bKash or Nagad — only when the job is done to your satisfaction.",
            },
          ].map((f, i) => (
            <div
              key={f.title}
              className="card-lift rounded-2xl border bg-card p-5 shadow-sm rise-in"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <div
                className={`grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br ${f.grad} text-white shadow-md`}
              >
                {f.icon}
              </div>
              <h3 className="mt-3.5 font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="panel-green relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white shadow-2xl shadow-primary/25 sm:px-10">
          <div className="pattern-dots absolute inset-0 opacity-25" aria-hidden="true" />
          <div
            className="absolute -left-8 -top-8 h-40 w-40 rounded-full border-[10px] border-white/8"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-10 -right-10 h-48 w-48 rounded-full border-[14px] border-white/8"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
              কাজ আছে? Get it done <span className="text-[oklch(0.85_0.14_92)]">today.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/75 sm:text-base">
              Book a trusted pro in minutes — or join as a provider and start earning with your skills. Zero
              commission, ever.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                onClick={() => navigate("/search")}
                className="cta-amber h-12 rounded-xl px-7 text-base font-bold"
              >
                Find a provider <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                onClick={() => navigate("/register")}
                className="h-12 rounded-xl border border-white/25 bg-white/10 px-7 text-base font-semibold text-white shadow-none backdrop-blur-sm hover:bg-white/20"
              >
                Become a provider
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------------- Stat block (green panel) ---------------- */

function StatBlock({
  num,
  label,
  icon,
  decimal,
}: {
  num: number | null;
  label: string;
  icon: React.ReactNode;
  decimal?: boolean;
}) {
  const counted = useCountUp(num, decimal);
  const shown =
    num == null
      ? "—"
      : decimal
        ? counted.toFixed(1)
        : Math.round(counted).toLocaleString("en-IN");
  return (
    <div>
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/12 text-[oklch(0.87_0.14_92)] shadow-inner">
        {icon}
      </div>
      <div className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{shown}</div>
      <div className="mt-1 text-sm text-white/70">{label}</div>
    </div>
  );
}
