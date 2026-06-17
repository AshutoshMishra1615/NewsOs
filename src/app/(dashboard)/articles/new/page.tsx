import { prisma } from '@/lib/db';
import ArticleEditor from './article-editor';

export default async function NewArticlePage() {
  const categories = await prisma.category.findMany();
  
  return <ArticleEditor categories={categories} />;
}
