import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, Eye, Calendar, User } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardHeader } from "@/app/components/ui/card";
import { Separator } from "@/app/components/ui/separator";
import { MarkdownRenderer } from "@/app/components/markdown-renderer";
import { getById } from "@/app/actions/knowledge-base/articles";
import Link from "next/link";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

async function getArticle(id: string) {
  try {
    const result = await getById(id);
    if (!result.success || !result.data) {
      return null;
    }
    return result.data;
  } catch (error) {
    console.error("Error fetching article:", error);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticle(id);

  if (!article) {
    return {
      title: "Article Not Found",
      description: "The requested article could not be found",
    };
  }

  return {
    title: article.title,
    description: article.content.substring(0, 150) + "...", // Create excerpt from content
  };
}

export default async function ArticlePage({ params }: Props) {
  const { id } = await params;
  const article = await getArticle(id);

  if (!article) {
    notFound();
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/portal/help">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Help Center
          </Link>
        </Button>
      </div>

      {/* Article Content */}
      <Card>
        <CardHeader className="space-y-4">
          {/* Status and Tags */}
          <div className="flex items-center gap-2">
            <Badge variant={article.status === "PUBLISHED" ? "default" : "secondary"}>
              {article.status}
            </Badge>
            {article.tags && article.tags.length > 0 && (
              <>
                {article.tags.map((tag, index) => (
                  <Badge key={index} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold tracking-tight">{article.title}</h1>

          {/* Article Meta */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Updated {format(new Date(article.updatedAt), "MMMM d, yyyy")}</span>
            </div>
            {article.views !== undefined && (
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4" />
                <span>{article.views} views</span>
              </div>
            )}
          </div>

          <Separator />
        </CardHeader>

        <CardContent>
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <MarkdownRenderer content={article.content} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
