import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  CreditCard,
  Dumbbell,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  User,
} from "lucide-react";
import { Container } from "@/components/shared/Container";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { logoutUser, selectAuth } from "@/store/slices/authSlice";
import { clearCart } from "@/store/slices/cartSlice";
import { cn } from "@/utils/cn";

const USER_NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/membership", label: "Memberships", icon: CreditCard, end: false },
  { to: "/dashboard/orders", label: "Orders", icon: ShoppingBag, end: false },
  { to: "/dashboard/personal-training", label: "Personal Training", icon: Dumbbell, end: false },
  { to: "/dashboard/profile", label: "Profile", icon: User, end: false },
];

export function UserDashboardLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(selectAuth);

  const handleLogout = async () => {
    dispatch(clearCart());
    await dispatch(logoutUser());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-[#292929] bg-[#111111]">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#B6FF00] font-display text-xl leading-none text-[#080808]">
              TF
            </span>
            <span className="font-display text-xl tracking-wider text-white">
              MEMBER PORTAL
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#A1A1AA] sm:inline">
              {user?.name} ({user?.email})
            </span>
            <Button asChild variant="outline" size="sm">
              <Link to="/">
                <ExternalLink className="h-3.5 w-3.5" />
                Public Site
              </Link>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void handleLogout()}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </Container>
      </header>

      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Member Dashboard Navigation"
            className="flex flex-row gap-2 overflow-x-auto rounded-md border border-[#292929] bg-[#111111] p-3 lg:flex-col"
          >
            {USER_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "flex min-h-[42px] shrink-0 items-center gap-3 rounded px-3 py-2 font-heading text-xs font-semibold uppercase tracking-wider transition-colors",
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

        <main className="lg:col-span-9">
          <Outlet />
        </main>
      </Container>
    </div>
  );
}
