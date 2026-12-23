import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateComparisonUsernames, validateGitHubUsername } from './comparison-usernames.ts';

describe('validateGitHubUsername', () => {
  it('rejects missing and whitespace-only inputs', () => {
    for (const input of [null, '', '   ', '\t\n']) {
      assert.deepEqual(validateGitHubUsername(input), {
        error: 'Username parameter is required',
      });
    }
  });

  it('rejects invalid GitHub usernames', () => {
    for (const username of ['-alice', 'alice-', 'ali--ce', 'ali_ce', 'ali/ce', 'ali ce', 'éclair', 'a'.repeat(40)]) {
      assert.deepEqual(validateGitHubUsername(username), {
        error: 'Username must be a valid GitHub username',
      });
    }
  });

  it('trims valid usernames and preserves their case', () => {
    assert.deepEqual(validateGitHubUsername(' Octo-Cat '), { username: 'Octo-Cat' });
    assert.deepEqual(validateGitHubUsername('a'), { username: 'a' });
    assert.deepEqual(validateGitHubUsername('a'.repeat(39)), { username: 'a'.repeat(39) });
  });
});

describe('validateComparisonUsernames', () => {
  it('rejects missing and whitespace-only inputs', () => {
    for (const [a, b] of [[null, 'octocat'], ['octocat', null], [' ', 'octocat'], ['octocat', '\t']]) {
      assert.deepEqual(validateComparisonUsernames(a, b), {
        error: 'Both userA and userB parameters are required',
      });
    }
  });

  it('rejects the same username regardless of case or surrounding whitespace', () => {
    for (const [a, b] of [['torvalds', 'Torvalds'], [' octocat ', 'octocat'], ['ALICE', 'alice ']]) {
      assert.deepEqual(validateComparisonUsernames(a, b), {
        error: 'Please provide two different usernames',
      });
    }
  });

  it('rejects invalid GitHub usernames in either position', () => {
    for (const username of ['-alice', 'alice-', 'ali--ce', 'ali_ce', 'ali/ce', 'ali ce', 'éclair', 'a'.repeat(40)]) {
      for (const [a, b] of [[username, 'octocat'], ['octocat', username]]) {
        assert.deepEqual(validateComparisonUsernames(a, b), {
          error: 'Both usernames must be valid GitHub usernames',
        });
      }
    }
  });

  it('trims distinct valid usernames and preserves their case for comparison results', () => {
    assert.deepEqual(validateComparisonUsernames(' Octo-Cat ', '\tAlice123 '), {
      userA: 'Octo-Cat',
      userB: 'Alice123',
    });
    assert.deepEqual(validateComparisonUsernames('a', 'a'.repeat(39)), {
      userA: 'a',
      userB: 'a'.repeat(39),
    });
  });
});
