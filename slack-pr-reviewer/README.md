# Slack PR Reviewer

A Node.js service that allows you to review GitHub Pull Requests directly from Slack.

## Features
- **Auto-Notifications**: Get notified in Slack when a new PR is opened.
- **Direct Actions**: Approve, Request Changes, or Comment directly from Slack buttons.
- **Interactive Modals**: Seamlessly enter feedback within Slack.
- **Threaded Context**: All review actions are posted as replies to the original notification.

## Prerequisites
1. **GitHub Personal Access Token**: Needs `repo` permissions to submit reviews.
2. **Slack App**:
   - Create a Slack App at [api.slack.com/apps](https://api.slack.com/apps).
   - Enable **Socket Mode**.
   - Enable **Interactivity & Shortcuts**.
   - Subscribe to Bot Events: `message.channels`.
   - Scopes: `chat:write`, `commands`, `incoming-webhook`.
3. **GitHub Webhook**: 
   - Point to `your-server.com/github/events`.
   - Select `Pull requests` event.

## Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and fill in your credentials.
4. Build the project:
   ```bash
   npm run build
   ```
5. Start the server:
   ```bash
   npm start
   ```

## Development
Run in watch mode:
```bash
npm run dev
```

## Configuration (.env)
- `SLACK_BOT_TOKEN`: `xoxb-...`
- `SLACK_SIGNING_SECRET`: Your app's signing secret.
- `SLACK_APP_TOKEN`: `xapp-...` (Required for Socket Mode).
- `SLACK_CHANNEL_ID`: The channel where notifications will be sent.
- `GITHUB_TOKEN`: Your GitHub PAT.
- `GITHUB_WEBHOOK_SECRET`: Secret used to verify GitHub webhooks.
- `PORT`: Port for the webhook receiver (default 3000).
