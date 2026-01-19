"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import { cn } from "@/lib/utils";
import "highlight.js/styles/github.css";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

interface CustomElementData {
  nested?: boolean;
  depth?: number;
}

interface CustomNode {
  data?: CustomElementData;
  type?: string;
  children?: any[];
}

// Custom remark plugin to handle nested lists and improve list formatting
function remarkEnhancedLists() {
  return (tree: any) => {
    const visit = (node: any, index: number, parent: any) => {
      // Handle list items and nested lists
      if (node.type === "list") {
        // Ensure proper nesting for lists
        node.children.forEach((listItem: any, i: number) => {
          if (listItem.type === "listItem") {
            // Check if this list item contains nested lists
            listItem.children.forEach((child: any, j: number) => {
              if (child.type === "list") {
                // Mark nested lists for special styling
                child.data = child.data || {};
                child.data.nested = true;
                child.data.depth = (node.data?.depth || 0) + 1;
              }
            });
          }
        });
      }

      // Add blank lines before lists that follow other content
      if (node.type === "list" && index > 0) {
        const prevNode = parent.children[index - 1];
        if (
          prevNode &&
          prevNode.type !== "paragraph" &&
          !prevNode.children?.some((child: any) => child.type === "text" && child.value.trim() === "")
        ) {
          // Insert a blank line before the list
          parent.children.splice(index, 0, {
            type: "paragraph",
            children: [{ type: "text", value: "" }],
          });
        }
      }

      if (node.children) {
        node.children.forEach((child: any, i: number) => visit(child, i, node));
      }
    };

    tree.children.forEach((child: any, i: number) => visit(child, i, tree));
  };
}

// Enhanced preprocessing for better nested list support
function preprocessMarkdown(content: string): string {
  return (
    content
      // Normalize indentation for nested lists (convert tabs to spaces)
      .replace(/\t/g, "    ")
      // Add blank line before lists that follow bold/italic text
      .replace(/(\*\*.*?\*\*|\*.*?\*|__.*?__|_.*?_)\n(-|\*|\+|\d+\.)\s/g, "$1\n\n$2 ")
      // Add blank line before top-level lists that follow any non-list content
      .replace(/([^\n])\n(-|\*|\+|\d+\.)\s/g, "$1\n\n$2 ")
      // Ensure proper spacing around headings
      .replace(/([^\n])\n(#{1,6}\s)/g, "$1\n\n$2")
      .replace(/(#{1,6}.*)\n([^#\n])/g, "$1\n\n$2")
      // Fix common nested list formatting issues
      .replace(/\n(\s{2,})(-|\*|\+|\d+\.)\s/g, "\n$1$2 ")
      // Ensure consistent spacing for nested items
      .replace(/\n(\s+)(-|\*|\+|\d+\.)\s/g, (match, spaces, marker) => {
        // Normalize to 2-space increments for nesting
        const level = Math.floor(spaces.length / 2);
        const normalizedSpaces = "  ".repeat(level);
        return `\n${normalizedSpaces}${marker} `;
      })
  );
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  const processedContent = preprocessMarkdown(content);

  return (
    <div className={cn("prose prose-gray dark:prose-invert max-w-none", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkEnhancedLists]}
        rehypePlugins={[rehypeHighlight, rehypeRaw]}
        components={{
          // Custom styling for different elements
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold mt-8 mb-4 text-gray-900 dark:text-gray-100">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-2xl font-bold mt-6 mb-3 text-gray-900 dark:text-gray-100">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xl font-bold mt-5 mb-2 text-gray-900 dark:text-gray-100">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-lg font-bold mt-4 mb-2 text-gray-900 dark:text-gray-100">{children}</h4>
          ),
          p: ({ children }) => <p className="mb-4 text-gray-700 dark:text-gray-300 leading-relaxed">{children}</p>,

          // Enhanced list components with better nesting support
          ul: ({ children, node, ...props }: any) => {
            const isNested = (node as CustomNode)?.data?.nested;
            const depth = (node as CustomNode)?.data?.depth || 0;

            // Different bullet styles for different nesting levels
            const bulletStyles = [
              "list-disc", // Level 0: filled circles
              "list-circle", // Level 1: empty circles
              "list-square", // Level 2: squares
              "list-disc", // Level 3+: back to filled circles
            ];

            const bulletStyle = bulletStyles[depth % bulletStyles.length];

            return (
              <ul className={cn(bulletStyle, "pl-6 space-y-1", isNested ? "mt-2 mb-2" : "mb-4", depth > 0 && "ml-2")}>
                {children}
              </ul>
            );
          },

          ol: ({ children, node, ...props }: any) => {
            const isNested = (node as CustomNode)?.data?.nested;
            const depth = (node as CustomNode)?.data?.depth || 0;

            // Different numbering styles for different nesting levels
            const numberStyles = [
              "list-decimal", // Level 0: 1, 2, 3
              "list-lower-alpha", // Level 1: a, b, c
              "list-lower-roman", // Level 2: i, ii, iii
              "list-upper-alpha", // Level 3: A, B, C
            ];

            const numberStyle = numberStyles[depth % numberStyles.length];

            return (
              <ol className={cn(numberStyle, "pl-6 space-y-1", isNested ? "mt-2 mb-2" : "mb-4", depth > 0 && "ml-2")}>
                {children}
              </ol>
            );
          },

          li: ({ children, node }) => {
            // Check if this list item contains nested lists
            const hasNestedList = React.Children.toArray(children).some(
              (child: any) => child?.type === "ul" || child?.type === "ol",
            );

            return (
              <li className={cn("text-gray-700 dark:text-gray-300 leading-relaxed", hasNestedList && "mb-2")}>
                {children}
              </li>
            );
          },

          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-blue-500 pl-4 py-2 mb-4 bg-blue-50 dark:bg-blue-900/20 italic">
              {children}
            </blockquote>
          ),

          // Fixed code block handling
          code: ({ node, inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || "");
            const language = match ? match[1] : "";

            if (inline) {
              return (
                <code
                  className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-2 py-1 rounded text-sm font-mono border"
                  {...props}
                >
                  {children}
                </code>
              );
            }

            return (
              <div className="relative mb-4">
                {language && (
                  <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-800 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700 rounded-t-lg">
                    <span className="font-medium">{language}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(String(children));
                        // You could add a toast notification here
                      }}
                      className="text-xs bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 px-2 py-1 rounded transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                )}
                <pre
                  className={cn(
                    "overflow-x-auto p-4 bg-gray-50 dark:bg-gray-900 text-sm",
                    language ? "rounded-b-lg" : "rounded-lg",
                    "border border-gray-200 dark:border-gray-700",
                  )}
                >
                  <code
                    className={className}
                    {...props}
                  >
                    {children}
                  </code>
                </pre>
              </div>
            );
          },

          // Remove the separate pre component since we handle it in code
          pre: ({ children }) => <>{children}</>,

          table: ({ children }) => (
            <div className="overflow-x-auto mb-4">
              <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 px-4 py-2 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => <td className="border border-gray-300 dark:border-gray-600 px-4 py-2">{children}</td>,
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-blue-600 dark:text-blue-400 hover:underline"
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              {children}
            </a>
          ),
          strong: ({ children }) => <strong className="font-bold text-gray-900 dark:text-gray-100">{children}</strong>,
          em: ({ children }) => <em className="italic text-gray-700 dark:text-gray-300">{children}</em>,
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}
