import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Input } from "@/app/components/ui/input";
import { Search, FileText, Clock, Eye, Wrench, Lightbulb, Shield, Wifi, Monitor, HardDrive, Users, Settings, HelpCircle, CreditCard, Bug } from "lucide-react";
import Link from "next/link";
import { 
  getKnowledgeBaseArticles, 
  getKnowledgeBaseCategories,
  type KnowledgeBaseArticle,
  type KnowledgeBaseCategory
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

export default async function ArticlesPage() {
  // Fetch articles and categories from database
  const [articlesResult, categoriesResult] = await Promise.all([
    getKnowledgeBaseArticles(),
    getKnowledgeBaseCategories()
  ]);

  const articles: KnowledgeBaseArticle[] = articlesResult.success ? articlesResult.articles || [] : [];
  const dbCategories: KnowledgeBaseCategory[] = categoriesResult.success ? categoriesResult.categories || [] : [];
  
  // Create categories list with "All Categories" first
  const categories = ["All Categories", ...dbCategories.map(cat => cat.name)];

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Base Articles</h1>
          <p className="text-muted-foreground">
            Find answers to common questions and learn about our processes
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search articles..."
            className="pl-10"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={category === "All Categories" ? "default" : "secondary"}
              className="cursor-pointer hover:bg-primary/80"
            >
              {category}
            </Badge>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/portal/help/article/${article.id}`}
            >
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <FileText className="h-5 w-5 text-muted-foreground mt-1" />
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Eye className="h-3 w-3" />
                      {article.views}
                    </div>
                  </div>
                  <CardTitle className="text-lg leading-snug">{article.title}</CardTitle>
                  <CardDescription>{article.excerpt}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const categoryData = dbCategories.find(cat => cat.name === article.category);
                        if (categoryData) {
                          const IconComponent = getIconComponent(categoryData.icon);
                          return <IconComponent className="h-4 w-4 text-muted-foreground" />;
                        }
                        return <HelpCircle className="h-4 w-4 text-muted-foreground" />;
                      })()}
                      <Badge variant="outline">{article.category}</Badge>
                    </div>

                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {article.updatedAt}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {article.tags.slice(0, 3).map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="text-xs"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Load More */}
        <div className="text-center pt-6">
          <p className="text-muted-foreground">
            Showing {articles.length} of {articles.length} articles
          </p>
        </div>
      </div>
    </div>
  );
}
