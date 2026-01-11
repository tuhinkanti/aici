import { App } from '@slack/bolt';
import { octokit } from '../index';
import {
  PRReviewValue,
  ActionBlockAction,
  SlackBlockActionBody,
  CommentBlockValue,
} from '../utils/types';
import { logger } from '../utils/logger';

function getUsername(body: SlackBlockActionBody | { user: { id: string; name?: string } }): string {
  return body.user.name || `<@${body.user.id}>`;
}

async function postErrorMessage(channelId: string, threadTs: string, message: string) {
  try {
    const { app } = await import('../index');
    await app.client.chat.postMessage({
      channel: channelId,
      thread_ts: threadTs,
      text: `❌ ${message}`,
    });
  } catch {
    logger.error('Failed to post error message to Slack');
  }
}

export const registerSlackInteractions = (app: App) => {
  // Handle Approve Button
  app.action('approve_pr', async ({ ack, body, action, client }) => {
    await ack();
    const typedBody = body as SlackBlockActionBody;
    const typedAction = action as ActionBlockAction;

    try {
      const { repo, pr_number } = JSON.parse(typedAction.value) as PRReviewValue;
      const [owner, name] = repo.split('/');

      logger.info(`Approving PR #${pr_number} by ${getUsername(typedBody)}`, { repo, pr_number });

      await octokit.rest.pulls.createReview({
        owner,
        repo: name,
        pull_number: pr_number,
        event: 'APPROVE',
        body: `Approved via Slack by @${getUsername(typedBody)}`,
      });

      await client.chat.postMessage({
        channel: typedBody.channel.id,
        thread_ts: typedBody.message.ts,
        text: `✅ PR #${pr_number} approved by <@${typedBody.user.id}>`,
      });
    } catch (error) {
      logger.error('Failed to approve PR', error);
      await postErrorMessage(typedBody.channel.id, typedBody.message.ts, 'Failed to approve PR. Check logs for details.');
    }
  });

  // Handle Request Changes / Comment buttons (open modal)
  app.action(/^(request_changes_pr|comment_pr)$/, async ({ ack, body, action, client }) => {
    await ack();
    const typedBody = body as SlackBlockActionBody;
    const typedAction = action as ActionBlockAction;
    const actionId = typedAction.action_id;
    const { repo, pr_number } = JSON.parse(typedAction.value) as PRReviewValue;

    logger.info(`Opening ${actionId} modal for PR #${pr_number}`, { repo, pr_number });

    try {
      await client.views.open({
        trigger_id: typedBody.trigger_id!,
        view: {
          type: 'modal',
          callback_id: 'submit_review_modal',
          private_metadata: JSON.stringify({
            repo,
            pr_number,
            actionId,
            channelId: typedBody.channel.id,
            threadTs: typedBody.message.ts,
          }),
          title: {
            type: 'plain_text',
            text: actionId === 'comment_pr' ? 'Add Comment' : 'Request Changes',
          },
          blocks: [
            {
              type: 'input',
              block_id: 'comment_block',
              element: {
                type: 'plain_text_input',
                multiline: true,
                action_id: 'comment_input',
                placeholder: { type: 'plain_text', text: 'Enter your feedback...' },
              },
              label: { type: 'plain_text', text: 'Feedback' },
            },
          ],
          submit: { type: 'plain_text', text: 'Submit' },
        },
      });
    } catch (error) {
      logger.error('Failed to open modal', error);
    }
  });

  // Handle Modal Submission
  app.view('submit_review_modal', async ({ ack, body, view, client }) => {
    await ack();
    const metadata = JSON.parse(view.private_metadata) as {
      repo: string;
      pr_number: number;
      actionId: string;
      channelId: string;
      threadTs: string;
    };

    const { repo, pr_number, actionId, channelId, threadTs } = metadata;
    const [owner, name] = repo.split('/');

    const commentBlock = view.state.values.comment_block?.comment_input as CommentBlockValue | undefined;
    const comment = commentBlock?.value;
    if (!comment) {
      logger.warn('Empty comment submitted');
      return;
    }

    const event = actionId === 'comment_pr' ? 'COMMENT' : 'REQUEST_CHANGES';
    const statusEmoji = actionId === 'comment_pr' ? '💬' : '❌';
    const statusText = actionId === 'comment_pr' ? 'commented' : 'requested changes';

    logger.info(`Submitting ${event} for PR #${pr_number}`, { repo, pr_number });

    try {
      await octokit.rest.pulls.createReview({
        owner,
        repo: name,
        pull_number: pr_number,
        event,
        body: `${comment}\n\n_Submitted via Slack by @${body.user.name || body.user.id}_`,
      });

      await client.chat.postMessage({
        channel: channelId,
        thread_ts: threadTs,
        text: `${statusEmoji} PR #${pr_number} ${statusText} by <@${body.user.id}>:\n> ${comment}`,
      });
    } catch (error) {
      logger.error('Failed to submit review', error);
      await postErrorMessage(channelId, threadTs, 'Failed to submit review. Check logs for details.');
    }
  });
};