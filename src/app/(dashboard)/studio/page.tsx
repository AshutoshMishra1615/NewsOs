import { LayoutStudio } from "@/components/studio/layout-studio";
import { prisma } from "@/lib/db";

export default async function StudioPage() {
  const articles = await prisma.article.findMany({
    where: { status: 'APPROVED' },
    include: { category: true }
  });

  const ads = await prisma.advertisement.findMany({
    where: { status: 'ACTIVE' }
  });

  return (
    <main className="md:ml-sidebar-width pt-toolbar-height h-screen flex relative">
      <LayoutStudio initialArticles={articles} initialAds={ads} />
    </main>
  );
}
