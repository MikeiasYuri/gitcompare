import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const fetchUserProfileMock = vi.hoisted(() => vi.fn());

vi.mock('@/services/comparison-service', () => ({
  fetchUserProfile: fetchUserProfileMock,
}));

import { GET } from './route';

function makeRequest(query: string) {
  return new NextRequest(`http://localhost:3000/api/github/user${query}`);
}

describe('GET /api/github/user', () => {
  beforeEach(() => {
    fetchUserProfileMock.mockReset();
  });

  it.each([
    ['missing', ''],
    ['empty', '?username='],
    ['whitespace-only', '?username=%20%09'],
  ])('returns 400 when username is %s', async (_label, query) => {
    const response = await GET(makeRequest(query));
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Username parameter is required' });
    expect(fetchUserProfileMock).not.toHaveBeenCalled();
  });

  it.each(['-alice', 'alice-', 'ali--ce', 'ali_ce', 'a'.repeat(40)])(
    'returns 400 for invalid username %s',
    async (username) => {
      const response = await GET(makeRequest(`?username=${encodeURIComponent(username)}`));
      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({ error: 'Username must be a valid GitHub username' });
      expect(fetchUserProfileMock).not.toHaveBeenCalled();
    }
  );

  it('trims a valid username before calling fetchUserProfile', async () => {
    const profile = { login: 'Octo-Cat' };
    fetchUserProfileMock.mockResolvedValue(profile);

    const response = await GET(makeRequest(`?username=${encodeURIComponent(' Octo-Cat ')}`));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(profile);
    expect(fetchUserProfileMock).toHaveBeenCalledWith('Octo-Cat');
  });
});
