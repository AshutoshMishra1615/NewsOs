'use server';

import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function createAd(formData: FormData) {
  const title = formData.get('title') as string;
  const clientName = formData.get('clientName') as string;
  const size = formData.get('size') as "FULL" | "HALF" | "QUARTER" | "CUSTOM";

  await prisma.advertisement.create({
    data: {
      title,
      clientName,
      size,
      status: 'ACTIVE',
    }
  });

  revalidatePath('/ads');
}

export async function bookAd(advertiserId: string, editionId: string, advertisementId: string, slotSize: "FULL_PAGE" | "HALF_PAGE" | "QUARTER_PAGE" | "STRIP" | "CLASSIFIED") {
  // Simple rate card mock
  const rates = {
    FULL_PAGE: 1000,
    HALF_PAGE: 500,
    QUARTER_PAGE: 250,
    STRIP: 100,
    CLASSIFIED: 50
  };
  const ratePerUnit = rates[slotSize];
  const totalAmount = ratePerUnit; // Assumes 1 unit for simplicity

  await prisma.adBooking.create({
    data: {
      advertiserId,
      editionId,
      advertisementId,
      slotSize,
      ratePerUnit,
      totalAmount,
      status: 'CONFIRMED'
    }
  });

  revalidatePath('/ads');
  revalidatePath(`/editions/${editionId}`);
}
