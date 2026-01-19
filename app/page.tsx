"use client";

import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import {
  CircuitBoard,
  User,
  ChevronRight,
  Timer,
  FileSearch,
  Activity,
  Sparkles,
  Globe,
} from "lucide-react";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { CreateTicketDialog } from "@/app/components/CreateTicketDialog";
import { useUserWithRoles } from "@/app/hooks/use-user-with-roles";

export default function Home() {
  const { user, isStaff, isLoaded } = useUserWithRoles();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/10">
      {/* Enhanced Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center">
                <CircuitBoard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Helpdesk</h1>
                <p className="text-sm text-muted-foreground">Support Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <SignedOut>
                <SignInButton mode="modal">
                  <Button className="font-medium shadow-md hover:shadow-lg transition-all">
                    <User className="w-4 h-4 mr-2" />
                    Sign In
                  </Button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <div className="flex items-center gap-3">
                  {isStaff && (
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                    >
                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2"
                      >
                        <Activity className="w-4 h-4" />
                        Staff Dashboard
                      </Link>
                    </Button>
                  )}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 bg-accent rounded-full">
                      <UserButton />
                    </div>
                    {isLoaded && user && (
                      <div className="hidden sm:block">
                        <p className="text-sm font-medium text-foreground">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    )}
                  </div>
                </div>
              </SignedIn>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Main Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Need Support?</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Submit a support request or browse our help resources
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* Create Ticket Card */}
            <Card className="shadow-lg border-2 border-primary/20 hover:border-primary/30 transition-colors">
              <CardHeader className="text-center pb-6 bg-gradient-to-br from-primary/5 to-primary/10 rounded-t-lg">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                  <Activity className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl mb-2">Submit Support Request</CardTitle>
                <p className="text-muted-foreground">
                  Get help with technical issues, account problems, or general questions
                </p>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Timer className="w-6 h-6 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">Quick Response</p>
                    <p className="text-xs text-muted-foreground">Usually within 24h</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <FileSearch className="w-6 h-6 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">Easy Tracking</p>
                    <p className="text-xs text-muted-foreground">Follow progress online</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <CreateTicketDialog
                    className="w-full"
                    size="lg"
                  />

                  <div className="border-t pt-4">
                    <div className="text-center mb-4">
                      <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-primary/10 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-primary" />
                      </div>
                      <h4 className="font-semibold">What to Include</h4>
                    </div>
                    <div className="flex justify-center">
                      <div className="space-y-2 text-sm text-muted-foreground flex flex-col justify-center">
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/60 "></div>
                          <span>Detailed description of the issue</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/60 "></div>
                          <span>Steps to reproduce (if applicable)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary/60 "></div>
                          <span>Screenshots or error messages</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Portal Access Card */}
            <Card className="shadow-lg border-2 border-primary/20 hover:border-primary/30 transition-colors">
              <CardHeader className="text-center pb-6 bg-gradient-to-br from-primary/5 to-primary/10 rounded-t-lg">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                  <User className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl mb-2">Access Your Portal</CardTitle>
                <p className="text-muted-foreground">
                  Sign in to manage your support requests and access resources
                </p>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Activity className="w-6 h-6 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">Track Tickets</p>
                    <p className="text-xs text-muted-foreground">View status & history</p>
                  </div>
                  <div className="text-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <Sparkles className="w-6 h-6 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">Live Updates</p>
                    <p className="text-xs text-muted-foreground">Real-time notifications</p>
                  </div>
                </div>

                <Button
                  asChild
                  size="lg"
                  className="w-full "
                >
                  <Link
                    href="/portal"
                    className="flex items-center justify-center gap-3 font-semibold"
                  >
                    <User className="w-5 h-5" />
                    Access Support Portal
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </Button>

                <div className="border-t pt-6">
                  <div className="text-center mb-4">
                    <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-primary/10 flex items-center justify-center">
                      <Globe className="w-4 h-4 text-primary" />
                    </div>
                    <h4 className="font-semibold">Self-Service Resources</h4>
                  </div>
                  <div className="space-y-3">
                    <div className="text-center">
                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="hover:bg-muted/50 transition-colors w-full justify-center"
                      >
                        <Link
                          href="/portal/help"
                          className="flex items-center justify-center gap-3"
                        >
                          <FileSearch className="w-4 h-4 text-muted-foreground" />
                          Browse Help Articles
                        </Link>
                      </Button>
                    </div>
                    <div className="text-center pt-1">
                      <Badge
                        variant="outline"
                        className="text-xs"
                      >
                        <Timer className="w-3 h-3 mr-1" />
                        Mon-Fri 9AM-5PM
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Support Information */}
          <div className="bg-gradient-to-br from-muted/20 to-muted/30 rounded-xl p-8 border shadow-lg">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-2">Support Information</h3>
              <p className="text-muted-foreground">
                Everything you need to know about getting help
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <Timer className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold">Response Time</h4>
                <p className="text-sm text-muted-foreground">
                  We aim to respond to all tickets within 24 hours during business days
                </p>
              </div>

              <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <FileSearch className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold">Help Center</h4>
                <p className="text-sm text-muted-foreground">
                  Browse our knowledge base for quick answers to common questions
                </p>
              </div>

              <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h4 className="font-semibold">24/7 Access</h4>
                <p className="text-sm text-muted-foreground">
                  Submit tickets and track their status anytime, anywhere
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
