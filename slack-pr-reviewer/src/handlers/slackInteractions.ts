import { App } from '@slack/bolt';
import { octokit } from '../index';

export const registerSlackInteractions = (app: App) => {
  // Handle Approve Button
  app.action('approve_pr', async ({ ack, body, action, client }) => {
    await ack();
    const { repo, pr_number } = JSON.parse((action as any).value);
    const [owner, name] = repo.split('/');

    try {
      await octokit.rest.pulls.createReview({
        owner,
        repo: name,
        pull_number: pr_number,
        event: 'APPROVE',
        body: `Approved via Slack by @${(body as any).user.name}`,
      });

      await client.chat.postMessage({
        channel: (body as any).channel.id,
        thread_ts: (body as any).message.ts,
        text: `✅ PR #${pr_number} approved by <@${(body as any).user.id}>`,
      });
    } catch (error) {
      console.error(error);
    }
  });

  // Handle Request Changes / Comment buttons (open modal)
  app.action(/^(request_changes_pr|comment_pr)$/, async ({ ack, body, action, client }) => {
    await ack();
    const actionId = (action as any).action_id;
    const { repo, pr_number } = JSON.parse((action as any).value);

    await client.views.open({
      trigger_id: (body as any).trigger_id,
      view: {
        type: 'modal',
        callback_id: 'submit_review_modal',
        private_metadata: JSON.stringify({ repo, pr_number, actionId, channelId: (body as any).channel.id, threadTs: (body as any).message.ts }),
        title: { type: 'plain_text', text: actionId === 'comment_pr' ? 'Add Comment' : 'Request Changes' },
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
  });

  // Handle Modal Submission
  app.view('submit_review_modal', async ({ ack, body, view, client }) => {
    await ack();
    const { repo, pr_number, actionId, channelId, threadTs } = JSON.parse(view.private_metadata);
    const [owner, name] = repo.split('/');
    
    const comment = view.state.values?.comment_block?.comment_input?.value;
    if (!comment) return;

    const event = actionId === 'comment_pr' ? 'COMMENT' : 'REQUEST_CHANGES';
    const statusEmoji = actionId === 'comment_pr' ? '💬' : '❌';
    const statusText = actionId === 'comment_pr' ? 'commented' : 'requested changes';

    try {
      await octokit.rest.pulls.createReview({
        owner,
        repo: name,
        pull_number: pr_number,
        event,
        body: `${comment}\n\n_Submitted via Slack by @${body.user.name}_`,
      });

      await client.chat.postMessage({
        channel: channelId,
        thread_ts: threadTs,
        text: `${statusEmoji} PR #${pr_number} ${statusText} by <@${body.user.id}>:\n> ${comment}`,
      });
    } catch (error) {
      console.error(error);
    }
  });
};