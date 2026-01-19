import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Button } from "@/app/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { Search, FileText, MessageCircle, Mail, Clock, Wrench, Lightbulb, Shield, Wifi, Monitor, HardDrive, Users, Settings, HelpCircle, CreditCard, Bug } from "lucide-react";
import Link from "next/link";
import { 
  getKnowledgeBaseCategories, 
  getMostViewedArticles,
  type KnowledgeBaseCategory,
  type KnowledgeBaseArticle
} from "@/app/actions/knowledge-base/categories";

// Map icon names to Lucide React icons
function getIconComponent(iconName: string) {
  switch (iconName?.toLowerCase().trim()) {
    case 'wrench': return Wrench;
    case 'lightbulb': return Lightbulb;
    case 'shield': return Shield;
    case 'wifi': return Wifi;
    case 'monitor': return Monitor;
    case 'hard-drive': return HardDrive;
    case 'users': return Users;
    case 'settings': return Settings;
    case 'help-circle': return HelpCircle;
    case 'file-text': return FileText;
    case 'credit-card': return CreditCard;
    case 'bug': return Bug;
    default: return HelpCircle;
  }
}

export default async function HelpCenterPage() {
  // Fetch categories and popular articles from database
  const [categoriesResult, popularArticlesResult] = await Promise.all([
    getKnowledgeBaseCategories(),
    getMostViewedArticles(6)
  ]);

  const categories: KnowledgeBaseCategory[] = categoriesResult.success ? categoriesResult.categories || [] : [];
  const popularArticles: KnowledgeBaseArticle[] = popularArticlesResult.success ? popularArticlesResult.articles || [] : [];
  return (
    <div className="flex flex-col gap-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Help Center</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Find answers to common questions and get the help you need
        </p>

        <div className="max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for help articles..."
              className="pl-10 h-12"
            />
          </div>
        </div>
      </div>

      <Tabs
        defaultValue="browse"
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="browse">Browse Topics</TabsTrigger>
          <TabsTrigger value="popular">Popular Articles</TabsTrigger>
          <TabsTrigger value="contact">Contact Support</TabsTrigger>
        </TabsList>

        <TabsContent
          value="browse"
          className="space-y-6"
        >
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/portal/help/category/${encodeURIComponent(category.name)}`}
              >
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      {(() => {
                        const IconComponent = getIconComponent(category.icon);
                        return <IconComponent className="h-6 w-6 text-muted-foreground" />;
                      })()}
                      <div>
                        <CardTitle className="text-lg">{category.name}</CardTitle>
                        <CardDescription>{category.articleCount} articles</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{category.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </TabsContent>

        <TabsContent
          value="popular"
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Most Popular Articles</CardTitle>
              <CardDescription>The most viewed help articles this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {popularArticles.map((article) => (
                  <Link
                    key={article.id}
                    href={`/portal/help/article/${article.id}`}
                  >
                    <div className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                      <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="flex-1">
                        <h3 className="font-medium hover:underline">{article.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">{article.excerpt}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span>{article.category}</span>
                          <span>•</span>
                          <span>{article.views} views</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Search Results Container (hidden by default, shown when searching) */}
              <div className="hidden space-y-4">
                <p className="text-sm text-muted-foreground">Search results will appear here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent
          value="contact"
          className="space-y-6"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Submit a Support Ticket</CardTitle>
                <CardDescription>Get personalized help from our support team</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Can't find what you're looking for? Submit a support ticket and our team will help
                  you resolve your issue.
                </p>
                <Button
                  asChild
                  className="w-full"
                  size="lg"
                >
                  <Link href="/portal/submit">
                    <MessageCircle className="mr-2 h-5 w-5" />
                    Submit Ticket
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>How to reach our support team</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Email Support</p>
                      <p className="text-sm text-muted-foreground">support@company.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Response Time</p>
                      <p className="text-sm text-muted-foreground">Usually within 24 hours</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
