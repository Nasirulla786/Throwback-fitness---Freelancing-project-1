import { Link } from "react-router-dom";
import { Container } from "@/components/shared/Container";
import { BRAND_CONFIG } from "@/config/brandAssets";
import { useAppSelector } from "@/hooks/useAppStore";
import { selectPublicSiteSettings } from "@/store/slices/siteSettingsSlice";

export function Footer() {
  const settings = useAppSelector(selectPublicSiteSettings);
  const info = settings?.businessInfo;

  return (
    <footer className="border-t border-[#292929] bg-[#111111] text-white">
      <Container className="py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#B6FF00] font-display text-xl leading-none text-[#080808]">
                TF
              </span>
              <span className="font-display text-2xl tracking-wider">
                {info?.gymName || BRAND_CONFIG.brandName}
              </span>
            </div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#B6FF00]">
              {info?.tagline || BRAND_CONFIG.tagline}
            </p>
            <p className="text-sm leading-relaxed text-[#A1A1AA]">
              Modern strength, conditioning, personal coaching, and performance nutrition—engineered
              for disciplined daily training.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-white">
              Explore
            </h3>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li><Link to="/about" className="hover:text-[#B6FF00]">About the Gym</Link></li>
              <li><Link to="/facilities" className="hover:text-[#B6FF00]">Facilities &amp; Zones</Link></li>
              <li><Link to="/memberships" className="hover:text-[#B6FF00]">Membership Plans</Link></li>
              <li><Link to="/personal-training" className="hover:text-[#B6FF00]">Personal Training</Link></li>
              <li><Link to="/supplements" className="hover:text-[#B6FF00]">Supplements Store</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-white">
              Member Access
            </h3>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li><Link to="/login" className="hover:text-[#B6FF00]">Member Login</Link></li>
              <li><Link to="/register" className="hover:text-[#B6FF00]">Create Account</Link></li>
              <li><Link to="/forgot-password" className="hover:text-[#B6FF00]">Password Recovery</Link></li>
              <li><Link to="/contact" className="hover:text-[#B6FF00]">Contact &amp; Inquiries</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-[0.12em] text-white">
              Location &amp; Hours
            </h3>
            <div className="space-y-2 text-sm text-[#A1A1AA]">
              <p>{info?.address || "Address configurable in Admin Settings"}</p>
              <p>{info?.phone || "Phone configurable in Admin Settings"}</p>
              <p>{info?.email || "Email configurable in Admin Settings"}</p>
              <p className="text-xs text-[#71717A]">
                {info?.operatingHours || "Operating hours configurable in Admin Settings"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#292929] pt-6 text-xs text-[#71717A] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {info?.gymName || BRAND_CONFIG.brandName}. All rights reserved.</p>
          <p>Managed dynamically via MongoDB &amp; Admin Settings.</p>
        </div>
      </Container>
    </footer>
  );
}
