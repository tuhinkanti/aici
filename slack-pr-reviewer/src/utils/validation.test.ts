import { validatePRPayload } from '../utils/validation';

describe('validatePRPayload', () => {
  it('should validate correct PR payload', () => {
    const validPayload = {
      action: 'opened',
      pull_request: {
        number: 123,
        title: 'Test PR',
        html_url: 'https://github.com/test/repo/pull/123',
        body: 'Test body',
        user: {
          login: 'testuser',
        },
      },
      repository: {
        full_name: 'test/repo',
        html_url: 'https://github.com/test/repo',
      },
    };

    expect(validatePRPayload(validPayload)).toBe(true);
  });

  it('should reject payload with missing pull_request', () => {
    const invalidPayload = {
      action: 'opened',
      repository: {
        full_name: 'test/repo',
        html_url: 'https://github.com/test/repo',
      },
    };

    expect(validatePRPayload(invalidPayload)).toBe(false);
  });

  it('should reject payload with null body (valid), but wrong types', () => {
    const invalidPayload = {
      action: 'opened',
      pull_request: {
        number: '123',
        title: 'Test PR',
        html_url: 'https://github.com/test/repo/pull/123',
        body: 'Test body',
        user: {
          login: 'testuser',
        },
      },
      repository: {
        full_name: 'test/repo',
        html_url: 'https://github.com/test/repo',
      },
    };

    expect(validatePRPayload(invalidPayload)).toBe(false);
  });

  it('should accept payload with null body', () => {
    const payloadWithNullBody = {
      action: 'opened',
      pull_request: {
        number: 123,
        title: 'Test PR',
        html_url: 'https://github.com/test/repo/pull/123',
        body: null,
        user: {
          login: 'testuser',
        },
      },
      repository: {
        full_name: 'test/repo',
        html_url: 'https://github.com/test/repo',
      },
    };

    expect(validatePRPayload(payloadWithNullBody)).toBe(true);
  });
});
