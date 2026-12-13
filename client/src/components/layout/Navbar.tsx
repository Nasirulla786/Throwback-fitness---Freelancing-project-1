import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Container } from "@/components/shared/Container";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { clearCart, openDrawer, selectCartCount } from "@/store/slices/cartSlice";
import { logoutUser, selectAuth } from "@/store/slices/authSlice";
import { cn } from "@/utils/cn";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/facilities", label: "Facilities" },
  { to: "/memberships", label: "Memberships" },
  { to: "/personal-training", label: "Personal Training" },
  { to: "/supplements", label: "Supplements" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartCount);
  const { user } = useAppSelector(selectAuth);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#292929] bg-[#080808]/95">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-[#B6FF00] focus:px-4 focus:py-2 focus:font-heading focus:text-xs focus:font-bold focus:uppercase focus:text-[#080808]"
      >
        Skip to content
      </a>

      <Container>
        <div className="flex h-16 items-center justify-between gap-4 lg:h-[72px]">
          <Link
            to="/"
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#B6FF00] font-display text-xl leading-none text-[#080808]">
              TF
            </span>
            <div className="leading-none">
              <span className="block font-display text-2xl tracking-wider text-white">
                THROWBACK
              </span>
              <span className="block font-heading text-[10px] font-bold uppercase tracking-[0.22em] text-[#B6FF00]">
                Fitness
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "relative px-3 py-2 font-heading text-xs font-semibold uppercase tracking-[0.08em] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]",
                    isActive
                      ? "text-[#B6FF00] after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-[#B6FF00]"
                      : "text-[#A1A1AA] hover:text-white",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(openDrawer())}
              className="relative flex h-11 items-center gap-2 rounded border border-[#292929] bg-[#111111] px-3 text-sm font-medium text-white transition-colors hover:border-[#B6FF00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]"
              aria-label={`Open shopping cart with ${cartCount} items`}
            >
              <ShoppingBag className="h-4 w-4 text-[#B6FF00]" aria-hidden="true" />
              <span className="hidden font-heading text-xs font-bold uppercase tracking-wider sm:inline">
                Cart
              </span>
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#B6FF00] px-1.5 font-heading text-[11px] font-bold text-[#080808]">
                {cartCount}
              </span>
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              {user ? (
                <>
                  <Button asChild variant="outline" size="sm">
                    <Link to={user.role === "ADMIN" ? "/admin/dashboard" : "/dashboard"}>
                      {user.role === "ADMIN" ? "Admin" : "Dashboard"}
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      dispatch(clearCart());
                      void dispatch(logoutUser());
                    }}
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/login">Login</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/memberships">Join Now</Link>
                  </Button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded border border-[#292929] bg-[#111111] text-white transition-colors hover:border-[#B6FF00] xl:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B6FF00]"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </Container>

      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-40 xl:hidden">
          <div
            className="fixed inset-0 top-16 bg-black/75"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <nav
            id="mobile-navigation-drawer"
            aria-label="Mobile Navigation"
            className="relative z-10 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-[#292929] bg-[#080808] px-4 py-6"
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        "flex min-h-[44px] items-center justify-between rounded border px-4 font-heading text-sm font-bold uppercase tracking-wider transition-colors",
                        isActive
                          ? "border-[#B6FF00] bg-[#181818] text-[#B6FF00]"
                          : "border-transparent text-[#E4E4E7] hover:bg-[#111111] hover:text-white",
                      )
                    }
                  >
                    <span>{link.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#292929] pt-5">
              <Button asChild variant="outline">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link to="/register">Register</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
