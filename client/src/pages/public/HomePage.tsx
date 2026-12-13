import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Dumbbell, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { FacilityCard } from "@/components/shared/FacilityCard";
import { MembershipCard } from "@/components/shared/MembershipCard";
import { ProductCard } from "@/components/shared/ProductCard";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { EmptyState, LoadingState } from "@/components/shared/StateViews";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND_CONFIG } from "@/config/brandAssets";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { publicService } from "@/services/publicService";
import { addToCart } from "@/store/slices/cartSlice";
import { selectPlan, selectSelectedPlanId } from "@/store/slices/membershipSelectionSlice";
import type { Facility, MembershipPlan, SupplementProduct } from "@/types/domain";

const TRAINING_PILLARS = [
  {
    icon: Dumbbell,
    title: "Calibrated Iron & Turf",
    description:
      "Competition-grade racks, calibrated plates, and dedicated conditioning lanes built for real progression.",
  },
  {
    icon: Zap,
    title: "Structured Plans & Coaching",
    description:
      "Flexible 1, 3, and 12-month memberships paired with guided 1-on-1 personal training tracks.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Nutrition Store",
    description:
      "Curated protein, pre-workout, and recovery supplements with live stock visibility and direct cart checkout.",
  },
  {
    icon: Sparkles,
    title: "Unified Member Platform",
    description:
      "Track memberships, renewal dates, supplement orders, and PT applications from a single digital hub.",
  },
];

export function HomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const selectedPlanId = useAppSelector(selectSelectedPlanId);

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [products, setProducts] = useState<SupplementProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      publicService.getFacilities().catch(() => []),
      publicService.getMembershipPlans().catch(() => []),
      publicService.getProducts().catch(() => []),
    ])
      .then(([facs, memPlans, prods]) => {
        setFacilities(facs.slice(0, 3));
        setPlans(memPlans.slice(0, 3));
        setProducts(prods.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* 1. Cinematic Hero */}
      <section className="relative overflow-hidden border-b border-[#292929] bg-[#080808]">
        <img
          src={BRAND_CONFIG.heroImage}
          alt="Throwback Fitness obsidian strength training interior"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 to-[#080808]/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/50"
          aria-hidden="true"
        />

        <Container className="relative z-10 py-20 sm:py-28 lg:py-36">
          <div className="max-w-3xl space-y-6">
            <Badge variant="lime" className="tracking-[0.14em]">
              {BRAND_CONFIG.tagline}
            </Badge>

            <h1 className="font-display text-[52px] leading-[50px] tracking-[0.5px] text-white sm:text-[88px] sm:leading-[84px] sm:tracking-[1px]">
              BUILT DIFFERENT. <span className="text-[#B6FF00]">TRAIN</span> DIFFERENT.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#E4E4E7] sm:text-lg">
              A dark-luxury athletic space for lifters, young professionals, students, and
              dedicated athletes. Manage memberships, personal training, and performance
              supplements in one place.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button asChild size="lg">
                <Link to="/memberships">
                  Become a Member
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/supplements">Explore Supplements</Link>
              </Button>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Gym Introduction */}
      <section className="border-b border-[#292929] bg-[#111111] py-16 md:py-24">
        <Container className="space-y-12">
          <SectionHeading
            eyebrow="01 · About Throwback Fitness"
            title="Disciplined Training Without Distractions"
            description="Engineered around serious iron, purposeful conditioning, and clean digital management—so every session starts with clarity."
            action={
              <Button asChild variant="outline">
                <Link to="/about">
                  Our Philosophy
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {TRAINING_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded border border-[#292929] bg-[#111111] text-[#B6FF00]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-heading text-lg font-bold text-white">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    {pillar.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      {/* 3. Facilities Showcase */}
      <section className="border-b border-[#292929] bg-[#080808] py-16 md:py-24">
        <Container className="space-y-12">
          <SectionHeading
            eyebrow="02 · Training Zones"
            title="Purpose-Built Performance Spaces"
            description="Every square foot is organized by training intent—from heavy barbell work to sprint turf conditioning."
            action={
              <Button asChild variant="outline">
                <Link to="/facilities">
                  View All Facilities
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />

          {loading ? (
            <LoadingState label="Loading facilities..." />
          ) : facilities.length === 0 ? (
            <EmptyState
              title="No facilities published yet"
              description="Gym facility zones will appear here once configured by administration."
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {facilities.map((facility) => (
                <FacilityCard key={facility._id} facility={facility} compact />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* 4. Membership Plans */}
      <section className="border-b border-[#292929] bg-[#111111] py-16 md:py-24">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="03 · Membership Plans"
            title="Commit to Your Training Block"
            description="Active plans are managed in real time from the gym database."
            action={
              <Button asChild variant="outline">
                <Link to="/memberships">Compare Plans</Link>
              </Button>
            }
          />

          {loading ? (
            <LoadingState label="Loading membership plans..." />
          ) : plans.length === 0 ? (
            <EmptyState
              title="No membership plans available"
              description="Active membership plans will appear here once added by administration."
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {plans.map((plan) => (
                <MembershipCard
                  key={plan._id}
                  plan={plan}
                  isSelected={selectedPlanId === plan._id}
                  onSelect={(chosen) => {
                    dispatch(selectPlan(chosen._id));
                    navigate("/memberships");
                  }}
                />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* 5. Personal Training Section */}
      <section className="border-b border-[#292929] bg-[#080808] py-16 md:py-24">
        <Container>
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-md border border-[#292929] bg-[#181818]">
                <img
                  src={BRAND_CONFIG.ptShowcaseImage}
                  alt="Personal training barbell coaching session"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <SectionHeading
                eyebrow="04 · Personal Training"
                title="1-on-1 Coaching Built Around Your Goals"
                description="Apply for structured personal training blocks tailored to barbell mechanics, hypertrophy, or athletic conditioning."
              />

              <ul className="space-y-3 text-sm text-[#E4E4E7]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <span>Select an active PT package and preferred daily training time window.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <span>Application approval and trainer assignment are managed transparently.</span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button asChild size="lg">
                  <Link to="/personal-training">
                    Explore PT Packages
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/contact">Ask a Question</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 6. Supplement Highlights */}
      <section className="border-b border-[#292929] bg-[#111111] py-16 md:py-24">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="05 · Performance Store"
            title="Curated Supplements"
            description="Shop live store inventory synced directly with MongoDB."
            action={
              <Button asChild variant="outline">
                <Link to="/supplements">
                  Shop All Supplements
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />

          {loading ? (
            <LoadingState label="Loading supplements..." />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products available"
              description="Supplements will appear here once added to the store by administration."
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={(item) => void dispatch(addToCart({ product: item }))}
                />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* 7. Environment Gallery */}
      <section className="border-b border-[#292929] bg-[#080808] py-16 md:py-24">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="06 · Inside The Floor"
            title="Atmosphere That Demands Focus"
            description="High-contrast lighting, zero clutter, and equipment built for consistency."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BRAND_CONFIG.galleryImages.map((item) => (
              <figure
                key={item.id}
                className="group overflow-hidden rounded-md border border-[#292929] bg-[#181818]"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 ease-athletic group-hover:scale-105"
                  />
                </div>
                <figcaption className="border-t border-[#292929] px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider text-[#E4E4E7]">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* 8. Final CTA */}
      <section className="bg-[#080808] py-16 md:py-24">
        <Container>
          <div className="rounded-md border border-[#B6FF00]/50 bg-[#111111] p-8 sm:p-12 lg:p-16">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-3">
                <p className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#B6FF00]">
                  {BRAND_CONFIG.tagline}
                </p>
                <h2 className="font-display text-[44px] leading-[44px] tracking-wide text-white sm:text-[64px] sm:leading-[62px]">
                  STOP WAITING. START BUILDING.
                </h2>
                <p className="text-sm text-[#A1A1AA] sm:text-base">
                  Create your member account, choose a training plan, or stock up on supplements.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/register">
                    Create Member Account
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link to="/contact">Contact Gym</Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
