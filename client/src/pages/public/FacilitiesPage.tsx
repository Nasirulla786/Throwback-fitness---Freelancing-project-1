import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { FacilityCard } from "@/components/shared/FacilityCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState, ErrorState, LoadingState } from "@/components/shared/StateViews";
import { Button } from "@/components/ui/button";
import { publicService } from "@/services/publicService";
import type { Facility } from "@/types/domain";
import { cn } from "@/utils/cn";

export function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activeFilter, setActiveFilter] = useState("All Zones");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFacilities = () => {
    setLoading(true);
    setError(null);
    publicService
      .getFacilities()
      .then(setFacilities)
      .catch(() => setError("Unable to load gym facilities"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFacilities();
  }, []);

  const zones = useMemo(() => {
    const unique = Array.from(new Set(facilities.map((f) => f.zone).filter(Boolean)));
    return ["All Zones", ...unique];
  }, [facilities]);

  const filteredFacilities =
    activeFilter === "All Zones"
      ? facilities
      : facilities.filter((item) => item.zone === activeFilter);

  return (
    <div className="py-16 md:py-24">
      <Container className="space-y-12">
        <SectionHeading
          as="h1"
          eyebrow="Gym Facilities"
          title="Built for Strength, Conditioning & Coaching"
          description="Explore our active performance zones, equipment breakdown, and training services."
          display
          action={
            <Button asChild>
              <Link to="/memberships">
                View Memberships
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          }
        />

        {error && (
          <ErrorState
            description={error}
            action={<Button type="button" size="sm" onClick={loadFacilities}>Retry</Button>}
          />
        )}

        {loading ? (
          <LoadingState label="Loading facilities..." />
        ) : facilities.length === 0 ? (
          <EmptyState
            title="No facilities available"
            description="No gym facilities have been published yet. Add facilities via the Admin Panel."
          />
        ) : (
          <>
            {zones.length > 1 && (
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter facilities by zone">
                {zones.map((filter) => {
                  const active = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setActiveFilter(filter)}
                      aria-pressed={active}
                      className={cn(
                        "min-h-[40px] rounded-full border px-4 py-1.5 font-heading text-xs font-semibold uppercase tracking-wider transition-colors",
                        active
                          ? "border-[#B6FF00] bg-[#B6FF00] text-[#080808]"
                          : "border-[#292929] bg-[#181818] text-[#A1A1AA] hover:border-[#B6FF00]/60 hover:text-white",
                      )}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {filteredFacilities.map((facility) => (
                <FacilityCard key={facility._id} facility={facility} />
              ))}
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
