"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { Search, FileText, FolderOpen, PlusCircle, Settings, Loader2 } from "lucide-react";
import {
  getKnowledgeBaseArticles,
  searchKnowledgeBaseArticles,
  getArticlesByCategory,
  getKnowledgeBaseCategories,
  type KnowledgeBaseArticle,
  type KnowledgeBaseFolder,
  type KnowledgeBaseCategory,
} from "@/app/actions/knowledge-base/categories";

export default function KnowledgeBasePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [folders, setFolders] = useState<KnowledgeBaseFolder[]>([]);
  const [categories, setCategories] = useState<KnowledgeBaseCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch categories from database
  const fetchCategories = async () => {
    try {
      const result = await getKnowledgeBaseCategories();
      if (result.success && result.categories) {
        setCategories(result.categories);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // Load categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);

  // Fetch articles on component mount and when activeTab changes
  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      setError(null);

      try {
        let result;

        if (activeTab === "all") {
          result = await getKnowledgeBaseArticles();
        } else {
          // Use the active tab as the category name directly
          result = await getArticlesByCategory(activeTab);
        }

        if (result.success) {
          setArticles(result.articles || []);
          if ("folders" in result && Array.isArray(result.folders)) {
            setFolders(result.folders as KnowledgeBaseFolder[]);
          }
        } else {
          setError(result.error || "Failed to fetch articles");
        }
      } catch (err) {
        setError("An unexpected error occurred");
        console.error("Error fetching articles:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticles();
  }, [activeTab]);

  // Handle search
  useEffect(() => {
    const performSearch = async () => {
      if (searchQuery.trim() === "") {
        // If search is empty, refetch based on active tab
        return;
      }

      setIsLoading(true);
      try {
        const result = await searchKnowledgeBaseArticles(searchQuery);
        if (result.success) {
          setArticles(result.articles || []);
        } else {
          setError(result.error || "Search failed");
        }
      } catch (err) {
        setError("Search failed");
        console.error("Search error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce search
    const timeoutId = setTimeout(performSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  // Filter articles based on search query and active tab
  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      searchQuery === "" ||
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = activeTab === "all" || article.category === activeTab;

    return matchesSearch && matchesCategory;
  });

  // Navigate directly to edit page when clicking article
  const handleArticleClick = (id: string) => {
    router.push(`/dashboard/articles/${id}/edit`);
  };

  // Navigate to new article page
  const handleNewArticle = () => {
    router.push("/dashboard/articles/new");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Knowledge Base</h1>
        <p className="text-muted-foreground">
          Browse and manage knowledge base articles for common support issues.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search knowledge base..."
            className="pl-8 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/articles/categories")}
          >
            <Settings className="mr-2 h-4 w-4" />
            Categories
          </Button>
          <Button onClick={handleNewArticle}>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Article
          </Button>
        </div>
      </div>

      <Tabs
        defaultValue="all"
        className="space-y-4"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <TabsList>
          <TabsTrigger value="all">All Articles</TabsTrigger>
          {categories.map((category) => (
            <TabsTrigger
              key={category.id}
              value={category.name}
            >
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent
          value={activeTab}
          className="space-y-4"
        >
          {error && (
            <div className="flex items-center justify-center h-40 border rounded-lg bg-red-50">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center justify-center h-40 border rounded-lg">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <p className="text-muted-foreground">Loading articles...</p>
            </div>
          )}

          {!isLoading && !error && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredArticles.map((article) => (
                <Card
                  key={article.id}
                  className="cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => handleArticleClick(article.id)}
                >
                  <CardHeader className="flex flex-row items-center gap-2">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{article.title}</CardTitle>
                      <CardDescription>
                        {article.category} • Updated {article.updatedAt}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{article.excerpt}</p>
                  </CardContent>
                </Card>
              ))}

              {activeTab === "all" &&
                folders.map((folder) => (
                  <Card
                    key={folder.id}
                    className="cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => router.push(`/dashboard/articles/folder/${folder.id}`)}
                  >
                    <CardHeader className="flex flex-row items-center gap-2">
                      <FolderOpen className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-lg">{folder.title}</CardTitle>
                        <CardDescription>
                          {folder.category} • {folder.articleCount} articles
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{folder.excerpt}</p>
                    </CardContent>
                  </Card>
                ))}

              {filteredArticles.length === 0 && (
                <div className="col-span-full flex items-center justify-center h-40 border rounded-lg">
                  <p className="text-muted-foreground">No articles found matching your criteria</p>
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
