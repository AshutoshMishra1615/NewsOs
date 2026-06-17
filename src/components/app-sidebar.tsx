"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePermissions } from "@/hooks/use-permissions";
import { Action } from "@/lib/permissions";

type NavItem = {
  title: string;
  url: string;
  icon: string;
  actionRequired?: Action;
};

const navItems: NavItem[] = [
  { title: "Dashboard", url: "/", icon: "dashboard" },
  { title: "Articles", url: "/articles", icon: "description" },
  { title: "AI Assistant", url: "/ai", icon: "auto_awesome" },
  { title: "Layout Studio", url: "/studio", icon: "layers", actionRequired: "studio:access" },
  { title: "Ads", url: "/ads", icon: "campaign", actionRequired: "ad:manage" },
  { title: "Edition Manager", url: "/editions", icon: "newspaper", actionRequired: "edition:manage" },
  { title: "Admin", url: "/admin/users/invite", icon: "admin_panel_settings", actionRequired: "admin:access" },
];

export function AppSidebar({ user }: { user?: { name?: string | null, email?: string | null, image?: string | null, role?: string | null } }) {
  const pathname = usePathname();
  const { can, role } = usePermissions();

  return (
    <nav className="hidden md:flex docked fixed left-0 top-0 h-full w-sidebar-width bg-surface border-r border-outline-variant z-50 flex-col py-4 px-2">
      {/* Brand */}
      <div className="px-4 mb-8">
        <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">NewsPress OS</h1>
        <p className="font-ui-label-sm text-ui-label-sm text-on-surface-variant mt-1">Hindi Regional News</p>
      </div>
      
      {/* Links */}
      <div className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => {
          if (item.actionRequired && !can(item.actionRequired)) return null;
          
          const isActive = pathname === item.url || (item.url !== "/" && pathname.startsWith(item.url));
          return (
            <Link
              key={item.title}
              href={item.url}
              className={`flex items-center gap-3 px-4 py-2.5 rounded transition-colors group ${
                isActive 
                  ? "bg-surface-container-low text-secondary font-bold active:scale-95 transition-transform" 
                  : "text-on-surface-variant hover:bg-surface-container-low hover:text-secondary"
              }`}
            >
              <span 
                className="material-symbols-outlined text-[20px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {item.icon}
              </span>
              <span className="font-ui-label-bold text-ui-label-bold">{item.title}</span>
            </Link>
          );
        })}
      </div>

      {/* User Context Bottom */}
      <div className="mt-auto px-4 py-2 border-t border-outline-variant pt-4 flex items-center gap-3">
        <img 
          alt="User Profile" 
          src={user?.image || "https://lh3.googleusercontent.com/aida-public/AB6AXuAii1QtxpHmH9w_2RxjV9akKRdd3ub1n3_C-X6-WtzFpGI1SS9iZcufVp9NwABUnKhZSDQkLEv32-HG0HqGXKnbOp-3qWgShAlUtVV4Nl2bQxSZVWHPxKL7PWiSnsJImjH2XD4uXr8drqqNxLQfDB0uGiyNimfQXe7XuFrQDzOcq-x_sACqeGjyNVochYsVoJD0xjPOeiwtEGjaP5n9XWU0xXs7Pbkx85EhhbRNe1LNCylU2LQ9WSb5LkO6Y8KlJP0MClWAZmNApmJU"} 
          className="w-8 h-8 rounded-full object-cover border border-outline-variant"
        />
        <div className="flex flex-col">
          <span className="font-ui-label-bold text-ui-label-bold text-on-surface">{user?.name || "User"}</span>
          <span className="font-ui-label-sm text-ui-label-sm text-on-surface-variant bg-surface-container-high px-1 rounded w-fit mt-1">{role || "REPORTER"}</span>
        </div>
      </div>
    </nav>
  );
}
