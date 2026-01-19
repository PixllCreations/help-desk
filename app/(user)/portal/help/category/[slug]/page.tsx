import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { ArrowLeft, Search, FileText, Clock, Eye } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { 
  getKnowledgeBaseCategories, 
  getArticlesByCategory,
  type KnowledgeBaseCategory,
  type KnowledgeBaseArticle
} from "@/app/actions/knowledge-base/categories";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getCategoryData(categoryName: string) {
  try {
    // URL decode the category name 
    const decodedName = decodeURIComponent(categoryName);
    
    // Get category info and articles by category name
    const [categoriesResult, articlesResult] = await Promise.all([
      getKnowledgeBaseCategories(),
      getArticlesByCategory(decodedName)
    ]);

    // Find the specific category
    const category = categoriesResult.success && categoriesResult.categories 
      ? categoriesResult.categories.find(cat => cat.name === decodedName)
      : null;

    const articles = articlesResult.success ? articlesResult.articles || [] : [];

    return { category, articles };
  } catch (error) {
    console.error("Error fetching category data:", error);
    return { category: null, articles: [] };
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const { category, articles } = await getCategoryData(slug);

  if (!category) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          asChild
        >
          <Link href="/portal/help">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Help Center
          </Link>
        </Button>
      </div>

      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <span className="text-4xl">{category.icon}</span>
          <h1 className="text-4xl font-bold tracking-tight">{category.name}</h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{category.description}</p>

        <div className="max-w-md mx-auto">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder={`Search ${category.name.toLowerCase()}...`}
              className="pl-10 h-12"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">
          Articles in this category ({articles.length})
        </h2>
        {articles.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground">No articles found</h3>
              <p className="text-sm text-muted-foreground mt-2">
                There are no articles in this category yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {articles.map((article) => (
              <Link
                key={article.id}
                href={`/portal/help/article/${article.id}`}
              >
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start gap-3">
                      <FileText className="h-5 w-5 text-muted-foreground mt-1" />
                      <div className="flex-1">
                        <CardTitle className="text-lg hover:underline">{article.title}</CardTitle>
                        <CardDescription className="mt-2">{article.excerpt}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span>{article.views} views</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Updated {article.updatedAt}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
