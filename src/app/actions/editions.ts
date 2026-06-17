'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createEdition(formData: FormData) {
  const name = formData.get('name') as string;
  const dateStr = formData.get('date') as string;
  const date = dateStr ? new Date(dateStr) : new Date();

  await prisma.edition.create({
    data: {
      name: name || `Edition ${date.toLocaleDateString()}`,
      date,
      status: 'DRAFT',
    }
  });

  revalidatePath('/editions');
  revalidatePath('/');
  redirect('/editions');
}

export async function createSection(editionId: string, name: string) {
  await prisma.section.create({
    data: {
      name,
      editionId
    }
  });
  revalidatePath(`/editions/${editionId}`);
}

export async function lockEdition(editionId: string) {
  await prisma.edition.update({
    where: { id: editionId },
    data: { status: 'LOCKED' }
  });
  revalidatePath('/editions');
  revalidatePath(`/editions/${editionId}`);
}

export async function updateEditionSlots(editionId: string, slots: { id?: string; articleId: string; sectionId: string | null; sortOrder: number }[]) {
  // Run inside a transaction to completely sync the slots
  await prisma.$transaction(async (tx) => {
    // 1. Delete slots not in the new list (or simply clear all slots for this edition, and re-create to make sorting easier, wait, that breaks IDs if we care about them, but here it's fine)
    await tx.articleEditionSlot.deleteMany({
      where: { editionId }
    });

    // 2. Re-create the slots with the updated sectionId and sortOrder
    for (const slot of slots) {
      await tx.articleEditionSlot.create({
        data: {
          editionId,
          articleId: slot.articleId,
          sectionId: slot.sectionId,
          sortOrder: slot.sortOrder
        }
      });
    }
  });

  revalidatePath(`/editions/${editionId}`);
}
