import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { UserResource } from "@clerk/types";
import { UserWithRoles } from "@/src/application/services/Auth.service";
import { Button } from "./ui/button";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

interface SidebarProps {
  navItems: NavItem[];
  user: UserWithRoles | null;
  isLoaded: boolean;
  title: string;
  logoHref: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function Sidebar({ navItems, user, isLoaded, title, logoHref, collapsed = false, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  if (!isLoaded) {
    return null;
  }

  return (
    <div className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 transition-all duration-300 ${collapsed ? 'md:w-16' : 'md:w-64'}`}>
      <div className="flex flex-col flex-1 min-h-0 bg-card border-r border-border">
        <div className="flex items-center h-16 flex-shrink-0 px-4 border-b border-border">
          <Link
            href={logoHref}
            className="flex items-center gap-2 overflow-hidden"
          >
            <User className="h-6 w-6 text-foreground flex-shrink-0" />
            {!collapsed && <span className="font-semibold text-lg text-foreground truncate">{title}</span>}
          </Link>
          {onToggleCollapse && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleCollapse}
              className="ml-auto"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>
          )}
        </div>
        <div className="flex-1 flex flex-col overflow-y-auto pt-5 pb-4">
          <nav className="flex-1 px-2 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors relative",
                  pathname === item.href
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
                title={collapsed ? item.title : undefined}
              >
                <item.icon className={cn("h-5 w-5 flex-shrink-0", collapsed ? "mx-auto" : "mr-3")} />
                {!collapsed && <span className="truncate">{item.title}</span>}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex-shrink-0 flex border-t border-border p-4">
          <div className={cn("flex items-center w-full", collapsed ? "justify-center" : "justify-between")}>
            <div className={cn("flex items-center", collapsed ? "flex-col gap-1" : "gap-2")}>
              <div className="flex items-center justify-center w-8 h-8 bg-accent rounded-full">
                <SignedOut>
                  <SignInButton mode="modal">
                    <User className="h-full w-full hover:text-primary transition-colors duration-300 hover:scale-105 hover:backdrop-blur-sm hover:cursor-pointer" />
                  </SignInButton>
                </SignedOut>
                <SignedIn>
                  <UserButton />
                </SignedIn>
              </div>
              {!collapsed && (
                <div className="ml-3">
                  <p className="text-sm font-medium text-foreground">
                    {user ? 
                      (user.firstName || user.lastName ? 
                        `${user.firstName || ''} ${user.lastName || ''}`.trim() : 
                        user.email || ''
                      ) : 
                      ''
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {user?.email || ""}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
