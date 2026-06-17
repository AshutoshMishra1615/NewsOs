'use server';

import { prisma } from '@/lib/db';

export async function saveLayout(editionId: string, elements: any[]) {
  const edition = await prisma.edition.findUnique({
    where: { id: editionId },
    include: { pages: true }
  });

  if (!edition) {
    return { success: false, error: 'Edition not found' };
  }

  let page = edition.pages[0];
  if (!page) {
    // Auto-create a page for this edition if it doesn't exist
    page = await prisma.page.create({
      data: {
        editionId: edition.id,
        pageNumber: 1,
        layoutData: []
      }
    });
  }
  
  await prisma.page.update({
    where: { id: page.id },
    data: {
      layoutData: elements
    }
  });

  return { success: true };
}

export async function loadLayout(editionId: string) {
  const edition = await prisma.edition.findUnique({
    where: { id: editionId },
    include: { pages: true }
  });

  if (!edition || edition.pages.length === 0) {
    return [];
  }

  const page = edition.pages[0];
  return (page.layoutData as any[]) || [];
}
