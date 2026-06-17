import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ArticleTable } from "./article-table";

export default async function ArticlesPage() {
  const articles = await prisma.article.findMany({
    include: {
      author: true,
      category: true,
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 20
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold font-serif tracking-tight text-primary">Articles</h2>
          <p className="text-muted-foreground mt-1 font-sans">
            Manage your editorial content.
          </p>
        </div>
        <Link href="/articles/new" passHref>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Article
          </Button>
        </Link>
      </div>

      <ArticleTable initialArticles={articles} />
    </div>
  );
}
