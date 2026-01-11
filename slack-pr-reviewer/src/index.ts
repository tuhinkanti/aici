import { App, LogLevel } from '@slack/bolt';
import { Octokit } from 'octokit';
import dotenv from 'dotenv';
import express from 'express';
import { handleGithubWebhook } from './handlers/githubWebhook';
import { registerSlackInteractions } from './handlers/slackInteractions';

dotenv.config();

const port = Number(process.env.PORT) || 3000;

// Initialize Slack App
const app = new App({
  token: process.env.SLACK_BOT_TOKEN as string,
  signingSecret: process.env.SLACK_SIGNING_SECRET as string,
  appToken: process.env.SLACK_APP_TOKEN as string,
  socketMode: true,
  logLevel: LogLevel.DEBUG,
});

// Initialize GitHub Octokit
export const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

// Slack Interactions
registerSlackInteractions(app);

// Start Slack App
(async () => {
  await app.start();
  console.log('⚡️ Bolt app is running!');

  // Set up Express for GitHub Webhooks
  const receiver = express();
  receiver.use(express.json());

  receiver.post('/github/events', (req, res) => {
    handleGithubWebhook(req, res, app);
  });

  receiver.listen(port, () => {
    console.log(`🚀 Webhook receiver listening on port ${port}`);
  });
})();

export { app };