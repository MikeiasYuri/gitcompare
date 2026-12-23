import { NextRequest, NextResponse } from 'next/server';
import { fetchUserProfile } from '@/services/comparison-service';
import { validateGitHubUsername } from '@/lib/comparison-usernames';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const validated = validateGitHubUsername(searchParams.get('username'));

  if ('error' in validated) {
    return NextResponse.json(
      { error: validated.error },
      { status: 400 }
    );
  }

  try {
    const profile = await fetchUserProfile(validated.username);
    return NextResponse.json(profile);
  } catch (error) {
    console.error('User fetch error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch user';
    const status = message.includes('Not found') ? 404 : message.includes('Rate limited') ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
