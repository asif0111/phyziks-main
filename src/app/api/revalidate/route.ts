import { timingSafeEqual } from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { POSTS_CACHE_TAG } from '@/lib/storage';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || secret.trim().length === 0) {
    console.error('REVALIDATE_SECRET is not configured');
    return NextResponse.json({ error: 'Revalidation is not configured' }, { status: 500 });
  }

  const authorization = request.headers.get('authorization');
  const providedSecret = authorization?.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length)
    : '';
  const expectedBuffer = Buffer.from(secret);
  const providedBuffer = Buffer.from(providedSecret);

  if (
    expectedBuffer.length !== providedBuffer.length ||
    !timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  revalidateTag(POSTS_CACHE_TAG);
  revalidatePath('/', 'layout');
  return NextResponse.json({ revalidated: true });
}
