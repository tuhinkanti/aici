import { Request, Response } from 'express';
import { App } from '@slack/bolt';
import crypto from 'crypto';
import { validatePRPayload, GitHubPRPayload } from '../utils/validation';
import { validateEnv } from '../utils/env';
import { logger } from '../utils/logger';

export const handleGithubWebhook = async (req: Request, res: Response, slackApp: App) => {
  const signature = req.headers['x-hub-signature-256'] as string | undefined;
  const payload = req.body;

  if (!payload || typeof payload !== 'object') {
    logger.warn('Invalid payload received');
    return res.status(400).send('Invalid payload');
  }

  // Signature verification
  const env = validateEnv();
  if (env.GITHUB_WEBHOOK_SECRET) {
    if (!signature) {
      logger.warn('Missing signature header');
      return res.status(401).send('Missing signature');
    }
    if (!verifySignature(JSON.stringify(payload), signature, env.GITHUB_WEBHOOK_SECRET)) {
      logger.warn('Invalid signature received');
      return res.status(401).send('Invalid signature');
    }
  }

  const event = req.headers['x-github-event'];

  if (event === 'pull_request') {
    if (!validatePRPayload(payload)) {
      logger.warn('Invalid PR payload structure');
      return res.status(400).send('Invalid PR payload');
    }

    const prPayload = payload as GitHubPRPayload;

    if (prPayload.action === 'opened') {
      logger.info(`New PR opened: #${prPayload.pull_request.number} - ${prPayload.pull_request.title}`, {
        repo: prPayload.repository.full_name,
        url: prPayload.pull_request.html_url,
      });

      try {
        await slackApp.client.chat.postMessage({
          channel: env.SLACK_CHANNEL_ID,
          text: `New PR opened: ${prPayload.pull_request.title}`,
          blocks: [
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*New Pull Request Opened in <${prPayload.repository.html_url}|${prPayload.repository.full_name}>*`,
              },
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*<${prPayload.pull_request.html_url}|#${prPayload.pull_request.number} ${prPayload.pull_request.title}>*\nBy ${prPayload.pull_request.user.login}`,
              },
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: prPayload.pull_request.body
                  ? prPayload.pull_request.body.substring(0, 300) + (prPayload.pull_request.body.length > 300 ? '...' : '')
                  : '_No description provided._',
              },
            },
            {
              type: 'actions',
              elements: [
                {
                  type: 'button',
                  text: { type: 'plain_text', text: 'Approve' },
                  style: 'primary',
                  action_id: 'approve_pr',
                  value: JSON.stringify({ repo: prPayload.repository.full_name, pr_number: prPayload.pull_request.number }),
                },
                {
                  type: 'button',
                  text: { type: 'plain_text', text: 'Request Changes' },
                  style: 'danger',
                  action_id: 'request_changes_pr',
                  value: JSON.stringify({ repo: prPayload.repository.full_name, pr_number: prPayload.pull_request.number }),
                },
                {
                  type: 'button',
                  text: { type: 'plain_text', text: 'Comment' },
                  action_id: 'comment_pr',
                  value: JSON.stringify({ repo: prPayload.repository.full_name, pr_number: prPayload.pull_request.number }),
                },
              ],
            },
          ],
        });
      } catch (error) {
        logger.error('Failed to send Slack message for new PR', error);
        return res.status(500).send('Failed to send notification');
      }
    }
  }

  res.status(200).send('Event received');
};

function verifySignature(payload: string, signature: string, secret: string): boolean {
  try {
    const hmac = crypto.createHmac('sha256', secret);
    const digest = 'sha256=' + hmac.update(payload).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
  } catch {
    return false;
  }
}
