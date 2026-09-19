import React from "react";
import prisma from "@/lib/prisma";
import {
  ResourcesClientView,
  ResourceCardItem,
} from "@/components/resources/ResourcesClientView";

export const dynamic = "force-dynamic";

export default async function ResourcesPage() {
  let resources: ResourceCardItem[] = [];

  try {
    const dbItems = await prisma.campusResource.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });

    resources = dbItems.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      category: item.category,
      description: item.description,
      badge: item.badge,
      actionText: item.actionText,
      externalUrl: item.externalUrl || undefined,
    }));
  } catch (error) {
    console.error("Failed to query campus resources from database:", error);
    resources = [];
  }

  // Derive categories purely from backend records
  const categories = Array.from(
    new Set(["ALL", ...resources.map((r) => r.category.trim())])
  );

  return (
    <ResourcesClientView initialResources={resources} categories={categories} />
  );
}