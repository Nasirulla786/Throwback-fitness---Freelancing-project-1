import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Dumbbell,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { disableDevPreview, selectHasAdminAccess } from "@/store/slices/adminSlice";
import { logoutUser, selectAuth } from "@/store/slices/authSlice";
import { cn } from "@/utils/cn";

const ADMIN_NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/members", label: "Members", icon: Users },
  { to: "/admin/membership-plans", label: "Membership Plans", icon: CreditCard },
  { to: "/admin/memberships", label: "Memberships", icon: ShieldCheck },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/payments", label: "Payments", icon: Wallet },
  { to: "/admin/personal-training", label: "Personal Training", icon: Dumbbell },
  { to: "/admin/trainers", label: "Trainers", icon: UserCheck },
  { to: "/admin/facilities", label: "Facilities", icon: Building2 },
  { to: "/admin/settings", label: "Settings & QR", icon: Settings },
];

const SEGMENT_LABELS: Record<string, string> = {
  admin: "Admin",
  dashboard: "Dashboard",
  members: "Members",
  "membership-plans": "Membership Plans",
  memberships: "Memberships",
  products: "Products",
  orders: "Orders",
  payments: "Payments",
  "personal-training": "Personal Training",
  trainers: "Trainers",
  facilities: "Facilities",
  settings: "Settings & QR",
};

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(selectAuth);
  const isDevPreview = useAppSelector(selectHasAdminAccess);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const segments = pathname.split("/").filter(Boolean);

  const handleLogoutOrExit = async () => {
    dispatch(disableDevPreview());
    if (user) {
      await dispatch(logoutUser());
    }
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#080808] text-white">
      <aside
        aria-label="Admin Sidebar"
        className={cn(
          "hidden shrink-0 flex-col border-r border-[#292929] bg-[#111111] transition-[width] duration-150 lg:flex",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#292929] px-4">
          {!collapsed && (
            <Link to="/admin/dashboard" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#B6FF00] font-display text-xl leading-none text-[#080808]">
                TF
              </span>
              <span className="font-display text-xl tracking-wider text-white">TF ADMIN</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded border border-[#292929] bg-[#181818] text-[#A1A1AA] hover:border-[#B6FF00] hover:text-white"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-[42px] items-center gap-3 rounded px-3 py-2 font-heading text-xs font-semibold uppercase tracking-wider transition-colors",
                    isActive
                      ? "bg-[#B6FF00] text-[#080808]"
                      : "text-[#A1A1AA] hover:bg-[#181818] hover:text-white",
                    collapsed && "justify-center px-0",
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#292929] p-3">
          <Link
            to="/"
            className={cn(
              "flex min-h-[40px] items-center gap-3 rounded border border-[#292929] bg-[#181818] px-3 py-2 font-heading text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] hover:border-[#B6FF00] hover:text-white",
              collapsed && "justify-center px-0",
            )}
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Public Website</span>}
          </Link>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col border-r border-[#292929] bg-[#111111]">
            <div className="flex h-16 items-center justify-between border-b border-[#292929] px-4">
              <span className="font-display text-2xl tracking-wider text-white">TF ADMIN</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded border border-[#292929] text-[#A1A1AA]"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav aria-label="Mobile Admin Navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        "flex min-h-[44px] items-center gap-3 rounded px-3 py-2 font-heading text-xs font-semibold uppercase tracking-wider",
                        isActive
                          ? "bg-[#B6FF00] text-[#080808]"
                          : "text-[#A1A1AA] hover:bg-[#181818] hover:text-white",
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#292929] bg-[#080808]/95 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded border border-[#292929] bg-[#111111] text-white lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs">
              {segments.map((segment, index) => {
                const label = SEGMENT_LABELS[segment] ?? segment;
                const isLast = index === segments.length - 1;
                const path = `/${segments.slice(0, index + 1).join("/")}`;
                return (
                  <span key={path} className="flex items-center gap-1.5">
                    {index > 0 && <span className="text-[#71717A]">/</span>}
                    {isLast ? (
                      <span className="font-heading font-bold uppercase tracking-wider text-[#B6FF00]">
                        {label}
                      </span>
                    ) : (
                      <Link
                        to={segment === "admin" ? "/admin/dashboard" : path}
                        className="font-heading uppercase tracking-wider text-[#A1A1AA] hover:text-white"
                      >
                        {label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {isDevPreview && !user && (
              <Badge variant="warning" className="hidden sm:inline-flex">
                Dev Preview Mode
              </Badge>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                className="flex h-10 items-center gap-2 rounded border border-[#292929] bg-[#111111] px-3 text-xs hover:border-[#B6FF00]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B6FF00] font-heading text-[11px] font-bold text-[#080808]">
                  AD
                </span>
                <span className="hidden font-heading font-semibold uppercase tracking-wider sm:inline">
                  {user?.name || "Admin"}
                </span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-md border border-[#292929] bg-[#111111] p-2">
                  <div className="border-b border-[#292929] px-3 py-2">
                    <p className="font-heading text-xs font-bold text-white">
                      {user?.name || "Admin Session"}
                    </p>
                    <p className="text-[11px] text-[#A1A1AA]">
                      {user?.email || "Development Preview"}
                    </p>
                  </div>
                  <div className="mt-1 space-y-1">
                    <Link
                      to="/admin/settings"
                      className="flex items-center gap-2 rounded px-3 py-2 text-xs text-[#E4E4E7] hover:bg-[#181818]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#B6FF00]" />
                      Settings &amp; UPI QR
                    </Link>
                    <Link
                      to="/"
                      className="flex items-center gap-2 rounded px-3 py-2 text-xs text-[#E4E4E7] hover:bg-[#181818]"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-[#B6FF00]" />
                      View Public Website
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogoutOrExit()}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-[#EF4444] hover:bg-[#181818]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {user ? "Logout" : "Exit Dev Preview"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
