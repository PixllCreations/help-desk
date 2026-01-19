import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "./ui/sheet";
import { VisuallyHidden } from "./ui/visually-hidden";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

interface MobileMenuProps {
  navItems: NavItem[];
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  title: string;
  logoHref: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    avatar?: string;
  } | null;
}

export default function MobileMenu({ navItems, open, setOpen, title, logoHref, user }: MobileMenuProps) {
  const pathname = usePathname();

  return (
    <Sheet
      open={open}
      onOpenChange={setOpen}
    >
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden absolute left-4 top-3 z-40"
        >
          <Menu className="h-6 w-6" />
          <span className="sr-only">Open sidebar</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="p-0 w-64"
      >
        <VisuallyHidden>
          <SheetTitle>Navigation Menu</SheetTitle>
        </VisuallyHidden>
        <div className="flex flex-col h-full">
          <div className="flex items-center h-16 px-4 border-b border-border">
            <Link
              href={logoHref}
              className="flex items-center gap-2"
              onClick={() => setOpen(false)}
            >
              <User className="h-6 w-6 text-foreground" />
              <span className="font-semibold text-lg text-foreground">{title}</span>
            </Link>
          </div>
          <nav className="flex-1 px-2 pt-5 pb-4 overflow-y-auto">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors",
                  pathname === item.href
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.title}
              </Link>
            ))}
          </nav>
          <div className="flex-shrink-0 flex border-t border-border p-4">
            <div className="flex items-center w-full">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.avatar} alt={user?.firstName || user?.email || "User"} />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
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
                <p className="text-xs text-muted-foreground">{user?.email || ""}</p>
              </div>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
