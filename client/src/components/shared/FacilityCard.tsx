import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BRAND_CONFIG } from "@/config/brandAssets";
import type { Facility } from "@/types/domain";

interface FacilityCardProps {
  facility: Facility;
  compact?: boolean;
}

export function FacilityCard({ facility, compact = false }: FacilityCardProps) {
  const imageUrl = facility.images[0]?.url || BRAND_CONFIG.defaultFacilityImage;

  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[4/3] overflow-hidden border-b border-[#292929] bg-[#111111]">
        <img
          src={imageUrl}
          alt={facility.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-athletic group-hover:scale-105"
        />
        {facility.zone && (
          <div className="absolute left-3 top-3">
            <Badge variant="neutral" className="bg-[#080808]/90 text-white">
              {facility.zone}
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <h3 className="font-heading text-xl font-bold text-white">{facility.name}</h3>
          <p className="text-sm leading-relaxed text-[#A1A1AA]">{facility.description}</p>
        </div>

        {!compact && (facility.equipment.length > 0 || facility.services.length > 0) && (
          <div className="mt-5 space-y-4 border-t border-[#292929] pt-4">
            {facility.equipment.length > 0 && (
              <div>
                <p className="font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-[#B6FF00]">
                  Key Equipment
                </p>
                <ul className="mt-2 grid grid-cols-1 gap-1.5 text-xs text-[#E4E4E7]">
                  {facility.equipment.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#B6FF00]" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {facility.services.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {facility.services.map((service) => (
                  <Badge key={service} variant="neutral">
                    {service}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
