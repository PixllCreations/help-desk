"use client";

import type React from "react";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BarChart3, LayoutDashboard, LifeBuoy, Settings, TicketIcon, Users } from "lucide-react";
import Sidebar from "./Sidebar";
import MobileMenu from "./MobileMenu";
import { useUserWithRoles } from "../hooks/use-user-with-roles";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { user, loading } = useUserWithRoles();

  const router = useRouter();

  useEffect(() => {

    // Only redirect if we're done loading and still no user
    if (!user && !loading) {
      router.push("/");
    }
  }, [user, loading, router]);

  // Show loading while Clerk is loading or while we're fetching user data
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const navItems = [
    {
      title: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Tickets",
      href: "/dashboard/tickets",
      icon: TicketIcon,
    },
    {
      title: "Knowledge Base",
      href: "/dashboard/articles",
      icon: LifeBuoy,
    },
    {
      title: "Teams",
      href: "/dashboard/teams",
      icon: Users,
    },
    {
      title: "Analytics",
      href: "/dashboard/analytics",
      icon: BarChart3,
    },
    {
      title: "Settings",
      href: "/dashboard/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        navItems={navItems}
        user={user}
        isLoaded={!loading}
        title="Helpdesk"
        logoHref="/dashboard"
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <MobileMenu
        navItems={navItems}
        open={mobileMenuOpen}
        setOpen={setMobileMenuOpen}
        title="Helpdesk"
        logoHref="/dashboard"
        user={user}
      />
      <div className={`md:transition-all md:duration-300 flex flex-col flex-1 pt-16 md:pt-0 ${sidebarCollapsed ? 'md:pl-16' : 'md:pl-64'}`}>
        <main className="flex-1">
          <div className="py-6">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
