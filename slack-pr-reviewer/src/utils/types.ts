export interface PRReviewValue {
  repo: string;
  pr_number: number;
}

export interface ActionBlockAction {
  type: string;
  action_id: string;
  value: string;
}

export interface SlackBlockActionBody {
  type: string;
  user: {
    id: string;
    name?: string;
    team_id: string;
  };
  channel: {
    id: string;
  };
  message: {
    ts: string;
  };
  trigger_id?: string;
  team: {
    id: string;
  };
}

export interface CommentBlockValue {
  type: string;
  value: string;
}
