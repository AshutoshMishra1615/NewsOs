'use server';

import { prisma } from '@/lib/db';

export async function getDashboardStats() {
  const [
    totalArticles,
    draftEditions,
    activeAds,
    adBookings
  ] = await Promise.all([
    prisma.article.count(),
    prisma.edition.count({ where: { status: 'DRAFT' } }),
    prisma.advertisement.count({ where: { status: 'ACTIVE' } }),
    prisma.adBooking.findMany({ select: { totalAmount: true } })
  ]);

  const totalAdRevenue = adBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);

  // Fetch page views from EditionReadEvent
  const pageViews = await prisma.editionReadEvent.count().catch(() => 0);

  return {
    totalArticles,
    draftEditions,
    activeAds,
    totalAdRevenue,
    pageViews
  };
}
