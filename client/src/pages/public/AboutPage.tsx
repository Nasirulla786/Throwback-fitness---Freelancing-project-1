import { Link } from "react-router-dom";
import { ArrowRight, Compass, Flame, Target } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND_CONFIG } from "@/config/brandAssets";

const VALUES = [
  {
    icon: Target,
    title: "Mission",
    copy: "Provide an intentional, distraction-free training facility backed by clean digital access to memberships, coaching, and nutrition.",
  },
  {
    icon: Compass,
    title: "Vision",
    copy: "Become the benchmark modern training hub for students, young professionals, and strength athletes who value discipline over hype.",
  },
  {
    icon: Flame,
    title: "Training Philosophy",
    copy: "Master fundamentals, track progressive overload, recover intentionally, and stay consistent across every training cycle.",
  },
];

export function AboutPage() {
  return (
    <div>
      <section className="border-b border-[#292929] bg-[#080808] py-16 md:py-24">
        <Container className="space-y-8">
          <div className="max-w-3xl space-y-4">
            <Badge variant="lime">About Throwback Fitness</Badge>
            <h1 className="font-display text-[48px] leading-[46px] text-white sm:text-[72px] sm:leading-[70px]">
              BUILT FOR THOSE WHO <span className="text-[#B6FF00]">SHOW UP</span>.
            </h1>
            <p className="text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Throwback Fitness blends classic hard-work gym culture with modern digital
              infrastructure—pairing serious strength &amp; conditioning spaces with seamless
              membership, coaching, and supplement management.
            </p>
          </div>

          <div className="overflow-hidden rounded-md border border-[#292929] bg-[#181818]">
            <img
              src={BRAND_CONFIG.heroImage}
              alt="Throwback Fitness gym training environment"
              className="aspect-[16/7] w-full object-cover"
            />
          </div>
        </Container>
      </section>

      <section className="border-b border-[#292929] bg-[#111111] py-16 md:py-24">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Foundation"
            title="Mission, Vision & Training Philosophy"
            description="Every aspect of the floor is designed to remove friction and reward consistency."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded border border-[#292929] bg-[#111111] text-[#B6FF00]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-5 font-heading text-xl font-bold text-white">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">{item.copy}</p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-[#080808] py-16 md:py-24">
        <Container className="space-y-10">
          <SectionHeading
            eyebrow="Gallery"
            title="Inside the Training Environment"
            action={
              <Button asChild>
                <Link to="/memberships">
                  Explore Memberships
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            }
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {BRAND_CONFIG.galleryImages.map((item) => (
              <figure
                key={item.id}
                className="overflow-hidden rounded-md border border-[#292929] bg-[#181818]"
              >
                <img
                  src={item.image}
                  alt={item.caption}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
                <figcaption className="border-t border-[#292929] px-5 py-3.5 font-heading text-sm font-semibold text-white">
                  {item.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
