'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createArticle(formData: FormData) {
  const id = formData.get('id') as string | null;
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  const categoryId = formData.get('categoryId') as string;
  const priority = formData.get('priority') as "NORMAL" | "HIGH" | "BREAKING";
  
  const author = await prisma.user.findFirst();
  if (!author) throw new Error('No user found');

  if (id) {
    await prisma.article.update({
      where: { id },
      data: {
        title,
        content,
        categoryId,
        priority,
        wordCount: content.split(' ').length,
      }
    });
  } else {
    await prisma.article.create({
      data: {
        title,
        content,
        categoryId,
        priority,
        status: 'DRAFT',
        authorId: author.id,
        wordCount: content.split(' ').length,
      }
    });
  }

  revalidatePath('/articles');
  revalidatePath('/');
  redirect('/articles');
}

export async function saveArticleDraft(id: string, htmlContent: string) {
  await prisma.article.update({
    where: { id },
    data: {
      bodyDraft: htmlContent,
    }
  });
}

export async function addReviewComment(articleId: string, message: string) {
  const user = await prisma.user.findFirst(); 
  if (!user) throw new Error("Unauthenticated");

  await prisma.reviewThread.create({
    data: {
      articleId,
      authorId: user.id,
      message,
    }
  });

  revalidatePath(`/articles/${articleId}`);
}

export async function transitionArticle(articleId: string, transition: "SUBMIT" | "APPROVE" | "REJECT" | "PUBLISH" | "ARCHIVE", rejectionNote?: string, tx?: any) {
  const db = tx || prisma;
  const user = await db.user.findFirst(); 
  if (!user) throw new Error("Unauthenticated");

  const article = await db.article.findUnique({
    where: { id: articleId },
    include: { editionSlots: { include: { edition: true } } }
  });

  if (!article) throw new Error("Article not found");

  let newStatus = article.status;
  let updateData: any = {};

  if (transition === "SUBMIT") {
    if (article.status !== "DRAFT") throw new Error("Only drafts can be submitted");
    newStatus = "REVIEW";
    updateData.submittedAt = new Date();
    updateData.body = article.bodyDraft;
  } else if (transition === "APPROVE") {
    if (article.status !== "REVIEW") throw new Error("Only review articles can be approved");
    newStatus = "APPROVED";
    updateData.approvedAt = new Date();
    updateData.reviewedById = user.id;
  } else if (transition === "REJECT") {
    newStatus = "DRAFT";
    updateData.rejectionNote = rejectionNote;
    updateData.reviewedById = user.id;
  } else if (transition === "PUBLISH") {
    if (article.status !== "APPROVED") throw new Error("Only approved articles can be published");
    const hasLockedEdition = article.editionSlots.some((slot: any) => slot.edition.status === "LOCKED" || slot.edition.status === "PUBLISHED");
    if (!hasLockedEdition) {
      throw new Error("Cannot publish article not assigned to a LOCKED edition");
    }
    newStatus = "PUBLISHED";
    updateData.publishedAt = new Date();
  } else if (transition === "ARCHIVE") {
    newStatus = "ARCHIVED";
  }

  updateData.status = newStatus;

  await db.article.update({
    where: { id: articleId },
    data: updateData
  });

  if (!tx) {
    revalidatePath('/articles');
    revalidatePath(`/articles/${articleId}`);
  }
}

export async function bulkTransition(ids: string[], transition: "SUBMIT" | "APPROVE" | "REJECT" | "PUBLISH" | "ARCHIVE") {
  await prisma.$transaction(async (tx) => {
    for (const id of ids) {
      await transitionArticle(id, transition, undefined, tx);
    }
  });
  revalidatePath('/articles');
  return { success: true };
}

export async function searchArticles(query: string) {
  if (!query || query.trim() === '') {
    // Return standard recent articles if no query
    return prisma.article.findMany({
      include: { author: true, category: true },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
  }

  const formattedQuery = query.trim().split(/\s+/).join(' | ');

  // Using raw SQL for tsvector matching
  // Note: For this to work, we assume the DB has a tsvector column or we cast on the fly
  // But wait, we can just cast to tsvector on the fly for title and body if column doesn't exist yet!
  const results = await prisma.$queryRaw`
    SELECT a.*, row_to_json(u.*) as author, row_to_json(c.*) as category
    FROM "Article" a
    LEFT JOIN "User" u ON a."authorId" = u.id
    LEFT JOIN "Category" c ON a."categoryId" = c.id
    WHERE to_tsvector('simple', a.title || ' ' || coalesce(a.body, '')) @@ to_tsquery('simple', ${formattedQuery})
    ORDER BY a."createdAt" DESC
    LIMIT 20
  `;
  
  return results as any[];
}
