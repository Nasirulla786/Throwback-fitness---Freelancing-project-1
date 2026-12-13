import { Link, Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brandAssets";

export function AuthLayout() {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-[#080808] text-white lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-[#292929] lg:flex lg:flex-col lg:justify-between">
        <img
          src={BRAND_CONFIG.heroImage}
          alt="Throwback Fitness dark training floor"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-[#080808]/80"
          aria-hidden="true"
        />

        <div className="relative z-10 p-10">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#B6FF00] font-display text-2xl leading-none text-[#080808]">
              TF
            </span>
            <span className="font-display text-2xl tracking-wider text-white">
              THROWBACK FITNESS
            </span>
          </Link>
        </div>

        <div className="relative z-10 space-y-4 p-10">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#B6FF00]">
            {BRAND_CONFIG.tagline}
          </p>
          <h2 className="font-display text-6xl leading-[56px] tracking-wide text-white">
            {BRAND_CONFIG.heroMantra}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#A1A1AA]">
            Manage your gym memberships, supplement orders, and personal training applications in
            one centralized platform.
          </p>
        </div>
      </div>

      <main className="flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-[#A1A1AA] transition-colors hover:text-[#B6FF00]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Website
          </Link>

          <span className="font-display text-xl tracking-wider text-white lg:hidden">
            THROWBACK FITNESS
          </span>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <Outlet />
        </div>

        <p className="text-center text-xs text-[#71717A]">
          Throwback Fitness · Train Hard. Transform Strong.
        </p>
      </main>
    </div>
  );
}
