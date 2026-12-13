import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND_CONFIG } from "@/config/brandAssets";
import type { TrainerProfile } from "@/types/domain";

interface TrainerCardProps {
  trainer: TrainerProfile;
  onInquire?: (trainer: TrainerProfile) => void;
}

export function TrainerCard({ trainer, onInquire }: TrainerCardProps) {
  const imageUrl = trainer.image?.url || BRAND_CONFIG.ptShowcaseImage;

  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-[#292929] bg-[#111111]">
        <img
          src={imageUrl}
          alt={trainer.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-athletic group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge variant="lime" className="bg-[#080808]/90">
            {trainer.experienceYears} yrs experience
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <div>
            <h3 className="font-heading text-xl font-bold text-white">{trainer.name}</h3>
            <p className="mt-1 font-heading text-xs font-semibold uppercase tracking-[0.08em] text-[#B6FF00]">
              {trainer.specialization}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-[#A1A1AA]">{trainer.bio}</p>
        </div>

        {onInquire && (
          <div className="mt-6 border-t border-[#292929] pt-4">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => onInquire(trainer)}
            >
              Apply for Personal Training
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
