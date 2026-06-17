import { prisma } from '@/lib/db';
import ArticleEditor from '../new/article-editor';
import { notFound } from 'next/navigation';

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const article = await prisma.article.findUnique({
    where: { id }
  });

  if (!article) {
    notFound();
  }

  const categories = await prisma.category.findMany();
  
  return <ArticleEditor categories={categories} initialArticle={article} />;
}
