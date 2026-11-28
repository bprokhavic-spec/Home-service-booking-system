"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import { useRouter as useAppRouter } from "../router";
import { useAuth } from "../auth";
import type { ProviderDetail } from "@/lib/types";
import { AvatarInitial, RatingText, Stars, EmptyState } from "../ui-bits";
import { Spinner } from "./common";
import { money, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  BriefcaseBusiness,
  BadgeCheck,
  ArrowLeft,
  Clock,
  Star,
  Quote,
  Banknote,
} from "lucide-react";

export function ProviderDetailView({ id }: { id: number }) {
  const { navigate } = useAppRouter();
  const { user } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["provider", id],
    queryFn: () => api.get<ProviderDetail>(`/api/providers/${id}`),
  });

  if (isLoading) return <Spinner label="Loading provider..." />;
  if (isError || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <EmptyState
          title="Provider not found"
          body="This provider may have been suspended or removed."
          action={<Button variant="outline" onClick={() => navigate("/search")}>Back to search</Button>}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <button
        onClick={() => navigate("/search")}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to search
      </button>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          {/* Profile card */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <AvatarInitial name={data.name} className="h-16 w-16 text-2xl" />
              <div className="flex-1">
                <h1 className="text-2xl font-bold tracking-tight">{data.name}</h1>
                <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 font-medium text-secondary-foreground">
                    {data.category} {data.categoryBn ? `· ${data.categoryBn}` : ""}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {data.area}, Khulna
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BriefcaseBusiness className="h-3.5 w-3.5" /> {data.experienceYears} years experience
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BadgeCheck className="h-3.5 w-3.5" /> {data.completedJobs} completed job
                    {data.completedJobs === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="mt-3">
                  <RatingText avg={data.avgRating} count={data.reviewCount} />
                </div>
              </div>
            </div>
            {data.bio ? (
              <p className="mt-4 border-t pt-4 text-sm leading-relaxed text-muted-foreground">{data.bio}</p>
            ) : null}
          </div>

          {/* Reviews */}
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="text-lg font-bold">Reviews from customers</h2>
            {data.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No reviews yet — this provider is new on HomeCrew.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {data.reviews.map((r) => (
                  <div key={r.id} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <AvatarInitial name={r.customerName} className="h-8 w-8 text-sm" />
                        <div>
                          <div className="text-sm font-semibold">{r.customerName}</div>
                          <div className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</div>
                        </div>
                      </div>
                      <Stars rating={r.rating} />
                    </div>
                    {r.comment ? (
                      <p className="mt-2.5 flex gap-2 text-sm text-muted-foreground">
                        <Quote className="h-3.5 w-3.5 shrink-0 text-primary/50" />
                        {r.comment}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Side card */}
        <aside className="sticky top-20 h-fit space-y-4">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-3xl font-bold text-primary">{money(data.hourlyRate)}</div>
                <div className="text-xs text-muted-foreground">per hour · negotiable in chat</div>
              </div>
              <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
            </div>
            <Button
              className="mt-4 w-full bg-amber-500 text-amber-950 hover:bg-amber-600"
              onClick={() => navigate(`/search?provider=${data.id}`)}
            >
              Request this provider
            </Button>
            {user?.role === "customer" ? (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                You will pick the date and time on the next screen.
              </p>
            ) : !user ? (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                You will be asked to log in first.
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="text-sm font-bold">Good to know</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                The final price is agreed with the provider in chat before the job.
              </li>
              <li className="flex items-start gap-2">
                <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                Pay after the work is done — cash, bKash or Nagad. HomeCrew takes no payment online.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
