"use client";

import type React from "react";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HelpCircle, Home, Plus, TicketIcon } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import Sidebar from "./Sidebar";
import MobileMenu from "./MobileMenu";
import { useUserWithRoles } from "../hooks/use-user-with-roles";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  // Disabled for now. Home page auto redirects to dashboard if authenticated.
  // {
  //   title: "Home",
  //   href: "/",
  //   icon: Home,
  // },
  {
    title: "Dashboard",
    href: "/portal",
    icon: Home,
  },
  {
    title: "My Tickets",
    href: "/portal/tickets",
    icon: TicketIcon,
  },
  {
    title: "Submit Ticket",
    href: "/portal/submit",
    icon: Plus,
  },
  {
    title: "Help Center",
    href: "/portal/help",
    icon: HelpCircle,
  },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { user, isLoaded } = useUserWithRoles();

  // Don't render anything while auth is loading
  if (!isLoaded) {
    return null;
  }

  // Filter navigation items based on authentication
  const navItems = user
    ? [
        {
          title: "Dashboard",
          href: "/portal",
          icon: Home,
        },
        {
          title: "My Tickets",
          href: "/portal/tickets",
          icon: TicketIcon,
        },
        {
          title: "Submit Ticket",
          href: "/portal/submit",
          icon: Plus,
        },
        {
          title: "Help Center",
          href: "/portal/help",
          icon: HelpCircle,
        },
      ]
    : [
        {
          title: "Submit Ticket",
          href: "/portal/submit",
          icon: Plus,
        },
        {
          title: "Help Center",
          href: "/portal/help",
          icon: HelpCircle,
        },
      ];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        navItems={navItems}
        user={user}
        isLoaded={isLoaded}
        title="Support Portal"
        logoHref="/portal"
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <MobileMenu
        navItems={navItems}
        open={mobileMenuOpen}
        setOpen={setMobileMenuOpen}
        title="Support Portal"
        logoHref="/portal"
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
