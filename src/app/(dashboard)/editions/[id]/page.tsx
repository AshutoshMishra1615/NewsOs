import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { EditionBuilder } from "./edition-builder";

export default async function EditionDetailPage({ params }: { params: { id: string } }) {
  const { id } = await params;

  const edition = await prisma.edition.findUnique({
    where: { id },
    include: {
      sections: true,
      articles: {
        include: {
          article: true
        },
        orderBy: {
          sortOrder: 'asc'
        }
      },
      adBookings: {
        include: {
          advertisement: true,
          advertiser: true
        }
      }
    }
  });

  if (!edition) {
    return notFound();
  }

  // Fetch articles that are APPROVED or PUBLISHED
  const allAvailableArticles = await prisma.article.findMany({
    where: {
      status: { in: ['APPROVED', 'PUBLISHED'] }
    },
    orderBy: { updatedAt: 'desc' }
  });

  return (
    <main className="pt-[calc(theme(spacing.toolbar-height)+theme(spacing.canvas-margin))] md:pl-[calc(theme(spacing.sidebar-width)+theme(spacing.canvas-margin))] pr-canvas-margin pb-[calc(32px+theme(spacing.canvas-margin))] min-h-screen flex flex-col">
      <EditionBuilder edition={edition} availableArticles={allAvailableArticles} />
    </main>
  );
}
