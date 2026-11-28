"use client";

import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "../api";
import { useRouter as useAppRouter } from "../router";
import { useAuth } from "../auth";
import type { ProviderListItem } from "@/lib/types";
import { ProviderCard, EmptyState, AvatarInitial, RatingText } from "../ui-bits";
import { Spinner, PageHeading } from "./common";
import { money, todayInDhaka } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search as SearchIcon,
  MapPin,
  Info,
  CalendarDays,
  Clock,
  Wallet,
  ArrowRight,
  SearchX,
  LogIn,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ProvidersResponse = {
  providers: (ProviderListItem & { completedJobs: number })[];
  areas: string[];
};

export function SearchView({ query }: { query: Record<string, string> }) {
  const { user } = useAuth();
  const { navigate } = useAppRouter();
  const queryClient = useQueryClient();

  const [q, setQ] = useState(query.q || "");
  const [appliedQ, setAppliedQ] = useState(query.q || "");
  const categoryId = Number(query.category) || 0;
  const [area, setArea] = useState(query.area || "all");
  const [sort, setSort] = useState(query.sort || "rating");
  const [selectedId, setSelectedId] = useState<number | null>(Number(query.provider) || null);

  const { data, isLoading } = useQuery({
    queryKey: ["providers", appliedQ, categoryId, area, sort],
    queryFn: () => {
      const params = new URLSearchParams();
      if (appliedQ) params.set("q", appliedQ);
      if (categoryId) params.set("category", String(categoryId));
      if (area && area !== "all") params.set("area", area);
      if (sort) params.set("sort", sort);
      return api.get<ProvidersResponse>(`/api/providers?${params.toString()}`);
    },
  });

  const providers = data?.providers || [];
  const selected = useMemo(
    () => providers.find((p) => p.id === selectedId) || providers[0] || null,
    [providers, selectedId]
  );

  const heading = categoryId
    ? `${providers[0]?.category || "Category"} providers`
    : appliedQ
      ? `Results for "${appliedQ}"`
      : "Find a provider";

  function applySearch(e: React.FormEvent) {
    e.preventDefault();
    setAppliedQ(q.trim());
  }

  return (
    <>
      <section className="hero-mesh border-b">
        <div className="mx-auto max-w-7xl px-4 py-10">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{heading}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isLoading ? "Searching..." : `${providers.length} provider${providers.length === 1 ? "" : "s"} found in Khulna`}
          </p>

          <form onSubmit={applySearch} className="mt-4 flex max-w-2xl items-center gap-2 rounded-xl border bg-card p-2 shadow-sm">
            <SearchIcon className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Describe the problem — e.g. leaking tap, AC cooling problem"
              aria-label="Search providers"
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" className="h-10 shrink-0 px-4">
              Search
            </Button>
          </form>

          {/* Filters */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <FilterChip active={!categoryId} onClick={() => navigate("/search")} label="All" />
            {data?.providers && categoryId ? null : null}
            <CategoryChips activeId={categoryId} onNavigate={(id) => navigate(id ? `/search?category=${id}` : "/search")} />
            <div className="ml-auto flex items-center gap-2">
              <Select value={area} onValueChange={(v) => setArea(v)}>
                <SelectTrigger className="h-9 w-[150px] bg-card" aria-label="Filter by area">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  <SelectValue placeholder="Area" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All areas</SelectItem>
                  {(data?.areas || []).map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v)}>
                <SelectTrigger className="h-9 w-[170px] bg-card" aria-label="Sort providers">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rating">Top rated</SelectItem>
                  <SelectItem value="price_low">Price: low to high</SelectItem>
                  <SelectItem value="price_high">Price: high to low</SelectItem>
                  <SelectItem value="experience">Most experience</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1fr_380px]">
        {/* Provider list */}
        <div className="order-1 space-y-3">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          ) : providers.length === 0 ? (
            <EmptyState
              icon={<SearchX className="h-10 w-10" />}
              title="No providers found"
              body="Try a different category or keyword, or clear the filters to see all providers."
              action={
                <Button variant="outline" onClick={() => navigate("/search")}>
                  See all providers
                </Button>
              }
            />
          ) : (
            providers.map((p) => (
              <ProviderCard
                key={p.id}
                p={p}
                selected={selected?.id === p.id}
                onSelect={() => setSelectedId(p.id)}
              />
            ))
          )}
        </div>

        {/* Booking panel */}
        <div className="order-2">
          {isLoading ? null : selected ? (
            <BookingPanel key={selected.id} provider={selected} user={user} onBooked={async (id) => {
              await queryClient.invalidateQueries({ queryKey: ["bookings"] });
              navigate(`/chat/${id}`);
            }} />
          ) : null}
        </div>
      </div>
    </>
  );
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "bg-card text-muted-foreground hover:border-primary/40 hover:text-primary"
      )}
    >
      {label}
    </button>
  );
}

function CategoryChips({ activeId, onNavigate }: { activeId: number; onNavigate: (id: number) => void }) {
  const { data } = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get<{ categories: { id: number; name: string }[] }>("/api/categories"),
    staleTime: 300_000,
  });
  return (
    <>
      {(data?.categories || []).map((c) => (
        <FilterChip key={c.id} active={activeId === c.id} onClick={() => onNavigate(activeId === c.id ? 0 : c.id)} label={c.name} />
      ))}
    </>
  );
}

/* ---------------- Booking panel ---------------- */

export function BookingPanel({
  provider,
  user,
  onBooked,
}: {
  provider: ProviderListItem;
  user: { id: number; role: string } | null;
  onBooked: (bookingId: number) => Promise<void>;
}) {
  const [serviceDate, setServiceDate] = useState("");
  const [serviceTime, setTime] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");

  const mutation = useMutation({
    mutationFn: () =>
      api.post<{ id: number }>("/api/bookings", {
        providerId: provider.id,
        serviceDate,
        serviceTime,
        address,
        description,
        budget: budget || undefined,
      }),
    onSuccess: async (res) => {
      toast.success("Request sent! Now chat to agree on the price.");
      await onBooked(res.id);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const canBook = user?.role === "customer";

  return (
    <aside className="sticky top-20 rounded-xl border bg-card p-5 shadow-sm">
      <h2 className="text-lg font-bold">Request this provider</h2>
      <div className="mt-3 flex items-center gap-3 rounded-lg bg-secondary/60 p-3">
        <AvatarInitial name={provider.name} className="h-10 w-10" />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{provider.name}</div>
          <div className="text-xs text-muted-foreground">
            {provider.category} · {provider.area} · {money(provider.hourlyRate)}/hr
          </div>
        </div>
        <RatingText avg={provider.avgRating} count={provider.reviewCount} compact />
      </div>

      {!user ? (
        <div className="mt-4 space-y-3">
          <p className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            Log in as a customer to send a request. You and the provider agree on the price in chat — no payment is
            taken on the site.
          </p>
          <Button
            className="w-full bg-amber-500 text-amber-950 hover:bg-amber-600"
            onClick={() => window.open("#/login", "_self")}
          >
            <LogIn className="h-4 w-4" /> Log in to book
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            New here?{" "}
            <a href="#/register" className="font-medium text-primary underline">
              Create an account
            </a>
          </p>
        </div>
      ) : !canBook ? (
        <p className="mt-4 flex items-start gap-2 rounded-lg border bg-secondary/50 p-3 text-sm text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          Only customer accounts can send booking requests. You are signed in as a {user.role}.
        </p>
      ) : (
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="bk-date" className="flex items-center gap-1.5 text-xs">
                <CalendarDays className="h-3.5 w-3.5" /> Date
              </Label>
              <Input
                id="bk-date"
                type="date"
                min={todayInDhaka()}
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bk-time" className="flex items-center gap-1.5 text-xs">
                <Clock className="h-3.5 w-3.5" /> Time
              </Label>
              <Input id="bk-time" type="time" value={serviceTime} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bk-address" className="flex items-center gap-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5" /> Address
            </Label>
            <Input
              id="bk-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. House 12, Road 5, Sonadanga, Khulna"
              maxLength={255}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bk-desc">What needs to be done?</Label>
            <Textarea
              id="bk-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Living room lights are not working"
              maxLength={1000}
              required
            />
            <p className="text-right text-[11px] text-muted-foreground">{description.length}/1000</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bk-budget" className="flex items-center gap-1.5 text-xs">
              <Wallet className="h-3.5 w-3.5" /> Your budget (optional)
            </Label>
            <Input
              id="bk-budget"
              type="number"
              min={1}
              step={1}
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder={`Provider's rate is ${money(provider.hourlyRate)}/hr`}
            />
            <p className="text-[11px] text-muted-foreground">
              You can negotiate the final price with the provider in chat.
            </p>
          </div>
          <Button type="submit" disabled={mutation.isPending} className="w-full bg-amber-500 text-amber-950 hover:bg-amber-600">
            {mutation.isPending ? "Sending..." : "Send request"}
            {!mutation.isPending && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>
      )}
    </aside>
  );
}
