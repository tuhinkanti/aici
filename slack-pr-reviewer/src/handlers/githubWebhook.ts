import { Request, Response } from 'express';
import { App } from '@slack/bolt';
import crypto from 'crypto';

export const handleGithubWebhook = async (req: Request, res: Response, slackApp: App) => {
  const signature = req.headers['x-hub-signature-256'] as string;
  const payload = req.body;

  // Simple signature verification (optional but recommended)
  if (process.env.GITHUB_WEBHOOK_SECRET && !verifySignature(JSON.stringify(payload), signature)) {
    return res.status(401).send('Invalid signature');
  }

  const event = req.headers['x-github-event'];

  if (event === 'pull_request') {
    const { action, pull_request, repository } = payload;
    const channelId = process.env.SLACK_CHANNEL_ID!;

    if (action === 'opened') {
      await slackApp.client.chat.postMessage({
        channel: channelId,
        text: `New PR opened: ${pull_request.title}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*New Pull Request Opened in <${repository.html_url}|${repository.full_name}>*`,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*<${pull_request.html_url}|#${pull_request.number} ${pull_request.title}>*\nBy ${pull_request.user.login}`,
            },
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: pull_request.body ? (pull_request.body.substring(0, 300) + (pull_request.body.length > 300 ? '...' : '')) : '_No description provided._',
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
                value: JSON.stringify({ repo: repository.full_name, pr_number: pull_request.number }),
              },
              {
                type: 'button',
                text: { type: 'plain_text', text: 'Request Changes' },
                style: 'danger',
                action_id: 'request_changes_pr',
                value: JSON.stringify({ repo: repository.full_name, pr_number: pull_request.number }),
              },
              {
                type: 'button',
                text: { type: 'plain_text', text: 'Comment' },
                action_id: 'comment_pr',
                value: JSON.stringify({ repo: repository.full_name, pr_number: pull_request.number }),
              },
            ],
          },
        ],
      });
    }
  }

  res.status(200).send('Event received');
};

function verifySignature(payload: string, signature: string) {
  const hmac = crypto.createHmac('sha256', process.env.GITHUB_WEBHOOK_SECRET!);
  const digest = 'sha256=' + hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest));
}
