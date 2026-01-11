export interface GitHubPRPayload {
  action: string;
  pull_request: {
    number: number;
    title: string;
    html_url: string;
    body: string | null;
    user: {
      login: string;
    };
  };
  repository: {
    full_name: string;
    html_url: string;
  };
}

export function validatePRPayload(payload: unknown): payload is GitHubPRPayload {
  if (typeof payload !== 'object' || payload === null) return false;

  const pr = (payload as Record<string, unknown>).pull_request;
  const repo = (payload as Record<string, unknown>).repository;

  if (!pr || typeof pr !== 'object') return false;
  if (!repo || typeof repo !== 'object') return false;

  const typedPr = pr as Record<string, unknown>;
  const typedRepo = repo as Record<string, unknown>;

  return (
    typeof typedPr.number === 'number' &&
    typeof typedPr.title === 'string' &&
    typeof typedPr.html_url === 'string' &&
    (typedPr.body === null || typeof typedPr.body === 'string') &&
    typeof typedPr.user === 'object' &&
    typeof (typedPr.user as Record<string, unknown>).login === 'string' &&
    typeof typedRepo.full_name === 'string' &&
    typeof typedRepo.html_url === 'string'
  );
}
