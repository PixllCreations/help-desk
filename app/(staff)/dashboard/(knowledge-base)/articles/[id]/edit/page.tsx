"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/app/components/ui/tabs";
import { ArrowLeft, Save } from "lucide-react";

// Markdown renderer component with proper list handling
const MarkdownRenderer = ({ content }: { content: string }) => {
  const renderMarkdown = (text: string) => {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Handle unordered lists
      if (line.startsWith("- ")) {
        const listItems: React.ReactNode[] = [];
        let j = i;

        // Collect all consecutive list items
        while (j < lines.length && lines[j].startsWith("- ")) {
          listItems.push(
            <li
              key={j}
              className="mb-1 text-foreground"
            >
              {lines[j].replace("- ", "")}
            </li>,
          );
          j++;
        }

        elements.push(
          <ul
            key={i}
            className="ml-4 mb-4 list-disc space-y-1"
          >
            {listItems}
          </ul>,
        );
        i = j;
        continue;
      }

      // Handle ordered lists
      if (/^\d+\.\s/.test(line)) {
        const listItems: React.ReactNode[] = [];
        let j = i;

        // Collect all consecutive numbered list items
        while (j < lines.length && /^\d+\.\s/.test(lines[j])) {
          listItems.push(
            <li
              key={j}
              className="mb-1 text-foreground"
            >
              {lines[j].replace(/^\d+\.\s/, "")}
            </li>,
          );
          j++;
        }

        elements.push(
          <ol
            key={i}
            className="ml-4 mb-4 list-decimal space-y-1"
          >
            {listItems}
          </ol>,
        );
        i = j;
        continue;
      }

      // Headers
      if (line.startsWith("### ")) {
        elements.push(
          <h3
            key={i}
            className="text-lg font-semibold mt-4 mb-2 text-foreground"
          >
            {line.replace("### ", "")}
          </h3>,
        );
      } else if (line.startsWith("## ")) {
        elements.push(
          <h2
            key={i}
            className="text-xl font-bold mt-6 mb-3 text-foreground"
          >
            {line.replace("## ", "")}
          </h2>,
        );
      } else if (line.startsWith("# ")) {
        elements.push(
          <h1
            key={i}
            className="text-2xl font-bold mt-6 mb-4 text-foreground"
          >
            {line.replace("# ", "")}
          </h1>,
        );
      }
      // Bold text
      else if (line.includes("**")) {
        const parts = line.split("**");
        elements.push(
          <p
            key={i}
            className="mb-2 text-foreground"
          >
            {parts.map((part, idx) =>
              idx % 2 === 1 ? (
                <strong
                  key={idx}
                  className="font-bold"
                >
                  {part}
                </strong>
              ) : (
                part
              ),
            )}
          </p>,
        );
      }
      // Italic text
      else if (line.includes("*") && !line.startsWith("*")) {
        const parts = line.split("*");
        elements.push(
          <p
            key={i}
            className="mb-2 text-foreground"
          >
            {parts.map((part, idx) =>
              idx % 2 === 1 ? (
                <em
                  key={idx}
                  className="italic"
                >
                  {part}
                </em>
              ) : (
                part
              ),
            )}
          </p>,
        );
      }
      // Code blocks (inline)
      else if (line.includes("`")) {
        const parts = line.split("`");
        elements.push(
          <p
            key={i}
            className="mb-2 text-foreground"
          >
            {parts.map((part, idx) =>
              idx % 2 === 1 ? (
                <code
                  key={idx}
                  className="bg-muted px-1 py-0.5 rounded text-sm text-foreground font-mono"
                >
                  {part}
                </code>
              ) : (
                part
              ),
            )}
          </p>,
        );
      }
      // Links
      else if (line.includes("[") && line.includes("](")) {
        const linkRegex = /\[([^\]]+)\]$$([^)]+)$$/g;
        const parts = line.split(linkRegex);
        elements.push(
          <p
            key={i}
            className="mb-2 text-foreground"
          >
            {parts.map((part, idx) => {
              if (idx % 3 === 1) {
                return (
                  <a
                    key={idx}
                    href={parts[idx + 1]}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    {part}
                  </a>
                );
              } else if (idx % 3 === 2) {
                return null;
              }
              return part;
            })}
          </p>,
        );
      }
      // Empty lines
      else if (line.trim() === "") {
        elements.push(<br key={i} />);
      }
      // Regular paragraphs
      else {
        elements.push(
          <p
            key={i}
            className="mb-2 text-foreground leading-relaxed"
          >
            {line}
          </p>,
        );
      }

      i++;
    }

    return elements;
  };

  return <div className="max-w-none">{renderMarkdown(content)}</div>;
};

interface Article {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
}

const getArticleById = async (id: string): Promise<Article | null> => {
  try {
    const response = await fetch(`/api/articles/${id}`);
    if (!response.ok) {
      throw new Error("Failed to fetch article");
    }
    const result = await response.json();

    // Handle the API result structure
    if (result.success && result.data) {
      return result.data;
    } else {
      console.error("API returned error:", result.error);
      return null;
    }
  } catch (error) {
    console.error("Error fetching article:", error);
    return null;
  }
};

export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");
  const [articleId, setArticleId] = useState<string>("");
  const [formData, setFormData] = useState<{
    title: string;
    category: string;
    content: string;
    tags: string;
  }>({
    title: "",
    category: "",
    content: "",
    tags: "",
  });

  useEffect(() => {
    // Extract the id from params Promise
    const initializeArticleId = async () => {
      const { id } = await params;
      setArticleId(id);
    };

    initializeArticleId();
  }, [params]);

  useEffect(() => {
    if (!articleId) return;

    // Load article data
    const loadArticle = async () => {
      const article = await getArticleById(articleId);
      if (article) {
        setFormData({
          title: article.title,
          category: article.category,
          content: article.content,
          tags: article.tags.join(", "),
        });
      } else {
        // Article not found, redirect back
        router.push("/dashboard/knowledge-base");
      }
    };

    loadArticle();
  }, [articleId, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({ ...prev, category: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Redirect back to knowledge base after successful update
      router.push("/dashboard/knowledge-base");
    } catch (error) {
      console.error("Error updating article:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/knowledge-base")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Knowledge Base
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Edit Article</CardTitle>
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="edit">Edit</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
            >
              <TabsContent
                value="edit"
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="Article title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={handleCategoryChange}
                    required
                  >
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Esports">Esports</SelectItem>
                      <SelectItem value="TheNotWork">TheNotWork</SelectItem>
                      <SelectItem value="STEM">STEM</SelectItem>
                      <SelectItem value="Discord">Discord</SelectItem>
                      <SelectItem value="Registration">Registration</SelectItem>
                      <SelectItem value="Report">Report</SelectItem>
                      <SelectItem value="CrisisSupport">Crisis Support</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    name="content"
                    placeholder="Article content (supports Markdown)"
                    value={formData.content}
                    onChange={handleChange}
                    required
                    className="min-h-[400px] font-mono text-sm"
                  />
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>
                      <strong>Markdown formatting:</strong>
                    </p>
                    <p># Heading 1, ## Heading 2, ### Heading 3</p>
                    <p>**bold text**, *italic text*, `inline code`</p>
                    <p>- Bullet list, 1. Numbered list</p>
                    <p>[Link text](http://example.com)</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tags">Tags</Label>
                  <Input
                    id="tags"
                    name="tags"
                    placeholder="Enter tags separated by commas"
                    value={formData.tags}
                    onChange={handleChange}
                  />
                  <p className="text-xs text-muted-foreground">
                    Example: email, configuration, troubleshooting
                  </p>
                </div>
              </TabsContent>

              <TabsContent
                value="preview"
                className="space-y-4"
              >
                <div className="border rounded-lg p-6 bg-background">
                  <h1 className="text-3xl font-bold mb-4 text-foreground">
                    {formData.title || "Article Title"}
                  </h1>
                  <div className="mb-6">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                      {formData.category || "Category"}
                    </span>
                  </div>
                  <div className="text-foreground">
                    {formData.content ? (
                      <MarkdownRenderer content={formData.content} />
                    ) : (
                      <p className="text-muted-foreground">
                        Start typing in the Edit tab to see a preview...
                      </p>
                    )}
                  </div>
                  {formData.tags && (
                    <div className="mt-6 pt-4 border-t">
                      <h4 className="text-sm font-medium mb-2 text-foreground">Tags</h4>
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.split(",").map((tag, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10"
                          >
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>

          <CardFooter className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/dashboard/knowledge-base")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>Saving...</>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
