type ValidatedUsername = { username: string } | { error: string };
type ComparisonUsernames = { userA: string; userB: string } | { error: string };

const USERNAME_REQUIRED_ERROR = 'Username parameter is required';
const USERNAME_INVALID_ERROR = 'Username must be a valid GitHub username';

// GitHub usernames are 1–39 ASCII alphanumeric characters or single hyphens.
// Hyphens cannot occur at the start or end or consecutively.
const GITHUB_USERNAME = /^(?=.{1,39}$)[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/;

export function validateGitHubUsername(raw: string | null): ValidatedUsername {
  const username = raw?.trim();

  if (!username) {
    return { error: USERNAME_REQUIRED_ERROR };
  }

  if (!GITHUB_USERNAME.test(username)) {
    return { error: USERNAME_INVALID_ERROR };
  }

  return { username };
}

export function validateComparisonUsernames(
  rawUserA: string | null,
  rawUserB: string | null
): ComparisonUsernames {
  const userAResult = validateGitHubUsername(rawUserA);
  const userBResult = validateGitHubUsername(rawUserB);

  const isMissing = (result: ValidatedUsername) =>
    'error' in result && result.error === USERNAME_REQUIRED_ERROR;

  if (isMissing(userAResult) || isMissing(userBResult)) {
    return { error: 'Both userA and userB parameters are required' };
  }

  if ('error' in userAResult || 'error' in userBResult) {
    return { error: 'Both usernames must be valid GitHub usernames' };
  }

  if (userAResult.username.toLowerCase() === userBResult.username.toLowerCase()) {
    return { error: 'Please provide two different usernames' };
  }

  return { userA: userAResult.username, userB: userBResult.username };
}
