import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import type { MembershipPlan } from "@/types/domain";

interface MembershipCardProps {
  plan: MembershipPlan;
  isSelected?: boolean;
  onSelect: (plan: MembershipPlan) => void;
  ctaLabel?: string;
}

export function MembershipCard({
  plan,
  isSelected = false,
  onSelect,
  ctaLabel,
}: MembershipCardProps) {
  const highlighted = isSelected || plan.durationMonths === 3;

  return (
    <Card highlighted={highlighted} className="flex h-full flex-col justify-between p-0">
      <div>
        <CardHeader className="space-y-4 border-b border-[#292929]">
          <div className="flex items-center justify-between gap-2">
            <Badge variant={highlighted ? "solidLime" : "neutral"}>
              {plan.durationMonths} Calendar Month{plan.durationMonths > 1 ? "s" : ""}
            </Badge>
            {plan.durationMonths === 3 && (
              <span className="font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-[#B6FF00]">
                Quarterly
              </span>
            )}
          </div>

          <div>
            <h3 className="font-heading text-2xl font-bold tracking-tight text-white">
              {plan.name}
            </h3>
            <p className="mt-1 text-sm text-[#A1A1AA]">{plan.description}</p>
          </div>

          <div className="pt-1">
            <div className="font-heading text-3xl font-bold text-[#B6FF00]">
              ₹{plan.price.toLocaleString("en-IN")}
            </div>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Activated after manual UPI QR payment verification
            </p>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <ul className="space-y-3" aria-label={`${plan.name} benefits`}>
            {plan.benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5 text-sm text-[#E4E4E7]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B6FF00]" aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </div>

      <CardFooter className="pt-2">
        <Button
          type="button"
          variant={highlighted ? "default" : "outline"}
          className="w-full"
          disabled={!plan.isActive}
          onClick={() => onSelect(plan)}
        >
          {ctaLabel || (isSelected ? "Selected Plan" : `Select ${plan.name}`)}
        </Button>
      </CardFooter>
    </Card>
  );
}
