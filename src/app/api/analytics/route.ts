import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { editionId, section } = await req.json();

    if (!editionId) {
      return NextResponse.json({ error: 'Missing editionId' }, { status: 400 });
    }

    // Get IP for simple unique tracking (hashed to avoid PII)
    const forwardedFor = req.headers.get('x-forwarded-for');
    const ip = forwardedFor ? forwardedFor.split(',')[0] : 'unknown';
    
    // Hash the IP
    const ipHash = crypto.createHash('sha256').update(ip).digest('hex');

    await prisma.editionReadEvent.create({
      data: {
        editionId,
        section,
        ipHash
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Analytics Error:', error);
    return NextResponse.json({ error: 'Failed to record analytics' }, { status: 500 });
  }
}
