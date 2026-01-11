import { App, LogLevel as SlackLogLevel } from '@slack/bolt';
import { Octokit } from 'octokit';
import dotenv from 'dotenv';
import express, { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { handleGithubWebhook } from './handlers/githubWebhook';
import { registerSlackInteractions } from './handlers/slackInteractions';
import { validateEnv } from './utils/env';
import { logger } from './utils/logger';

dotenv.config();

const env = validateEnv();
const port = env.PORT;

// Request timeout middleware
const REQUEST_TIMEOUT_MS = 30000;
function timeoutMiddleware(req: Request, res: Response, next: NextFunction) {
  res.setTimeout(REQUEST_TIMEOUT_MS, () => {
    logger.warn(`Request timed out: ${req.method} ${req.path}`);
    res.status(504).json({ error: 'Request timeout' });
  });
  next();
}

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn(`Rate limit exceeded from ${req.ip}`);
    res.status(429).json({ error: 'Too many requests' });
  },
});

// Determine Slack log level
const getSlackLogLevel = (): SlackLogLevel => {
  const envLevel = process.env.LOG_LEVEL?.toUpperCase();
  switch (envLevel) {
    case 'DEBUG':
      return SlackLogLevel.DEBUG;
    case 'ERROR':
      return SlackLogLevel.ERROR;
    case 'WARN':
      return SlackLogLevel.WARN;
    default:
      return SlackLogLevel.INFO;
  }
};

// Initialize Slack App
const app = new App({
  token: env.SLACK_BOT_TOKEN,
  signingSecret: env.SLACK_SIGNING_SECRET,
  appToken: env.SLACK_APP_TOKEN,
  socketMode: true,
  logLevel: getSlackLogLevel(),
});

// Initialize GitHub Octokit
export const octokit = new Octokit({
  auth: env.GITHUB_TOKEN,
});

// Slack Interactions
registerSlackInteractions(app);

// Start Slack App
(async () => {
  await app.start();
  logger.info('⚡️ Slack Bolt app started');

  // Set up Express for GitHub Webhooks
  const receiver = express();
  receiver.use(express.json());
  receiver.use(timeoutMiddleware);

  // Health check endpoint
  receiver.get('/health', (req: Request, res: Response) => {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      slack: 'connected',
      github: 'configured',
    });
  });

  // GitHub webhook endpoint with rate limiting
  receiver.post('/github/events', limiter, (req: Request, res: Response) => {
    handleGithubWebhook(req, res, app);
  });

  receiver.listen(port, () => {
    logger.info(`🚀 Webhook receiver listening on port ${port}`);
  });
})();

export { app };