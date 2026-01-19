import { NextResponse } from "next/server";
import { db } from "@/src/infrastructure/database/client";
import { categories } from "@/src/infrastructure/database/schema";
import { randomUUID } from "crypto";

const existingCategories = [
  {
    name: "Technical Support",
    description: "Technical support issues, troubleshooting, and system problems",
    icon: "🔧",
    color: "#3B82F6",
  },
  {
    name: "Bug Reports", 
    description: "Bug reports and software issues",
    icon: "🐛",
    color: "#EF4444",
  },
  {
    name: "Account & Billing",
    description: "Account-related issues, billing, and subscription questions", 
    icon: "💳",
    color: "#10B981",
  },
  {
    name: "General Inquiry",
    description: "General inquiries that don't fit specific categories",
    icon: "❓",
    color: "#6B7280",
  },
  {
    name: "Feature Requests",
    description: "User suggestions for new features or improvements",
    icon: "✨",
    color: "#8B5CF6",
  },
  {
    name: "Esports",
    description: "Issues related to competitive gaming, leagues, or matches",
    icon: "🎮",
    color: "#F59E0B",
  },
  {
    name: "The NotWork",
    description: "Questions about VESL's internal tools, infrastructure, or 'The NotWork'",
    icon: "🔗",
    color: "#06B6D4",
  },
  {
    name: "STEM",
    description: "Support related to science, technology, engineering, and math events",
    icon: "🧪",
    color: "#84CC16",
  },
  {
    name: "Discord",
    description: "Issues specific to Discord server access, bots, or permissions",
    icon: "💬",
    color: "#5865F2",
  },
  {
    name: "Registration",
    description: "Problems encountered during user or team registration",
    icon: "📝",
    color: "#EC4899",
  },
  {
    name: "Report",
    description: "Reports of misconduct, bugs, rule violations, or other concerns",
    icon: "⚠️",
    color: "#DC2626",
  },
  {
    name: "Crisis Support",
    description: "Tickets where users seek urgent or mental health-related support",
    icon: "🆘",
    color: "#B91C1C",
  },
  {
    name: "Other",
    description: "For issues that do not clearly fit into any other category",
    icon: "📋",
    color: "#6B7280",
  },
];

export async function POST() {
  try {
    // Check if categories already exist
    const existingCount = await db.select().from(categories);
    if (existingCount.length > 0) {
      return NextResponse.json({ 
        message: `Categories already exist (${existingCount.length} found). Skipping seed.`,
        count: existingCount.length 
      });
    }

    // Insert categories
    const categoriesToInsert = existingCategories.map(category => ({
      id: randomUUID(),
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
    }));

    await db.insert(categories).values(categoriesToInsert);
    
    return NextResponse.json({ 
      message: `Successfully seeded ${categoriesToInsert.length} categories`,
      categories: categoriesToInsert 
    });
  } catch (error) {
    console.error("Error seeding categories:", error);
    return NextResponse.json(
      { error: "Failed to seed categories", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}