import { NextResponse } from 'next/server';
import { SpaceXApiService } from '@/services/spacex-api';

export async function GET() {
  try {
    const res = await fetch('https://api.spacexdata.com/v4/launches', {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`Upstream SpaceX API returned status ${res.status}`);
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch {
    // Fail gracefully with fallback dataset during upstream status 525/CORS errors
    const fallbackLaunches = await SpaceXApiService.getAllLaunches();
    return NextResponse.json(fallbackLaunches, { status: 200 });
  }
}