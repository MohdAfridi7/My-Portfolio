import { NextResponse } from 'next/server';
import { getPortfolio } from '@/lib/content';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getPortfolio());
}
