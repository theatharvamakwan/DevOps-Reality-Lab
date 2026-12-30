-- Storage draft. Review account integration before applying to a hosted database.
CREATE TABLE mission_attempts (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL,
  mission_id text NOT NULL,
  scenario_version text NOT NULL,
  revision integer NOT NULL CHECK (revision >= 0),
  status text NOT NULL CHECK (status IN ('active', 'completed')),
  state_json jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  CHECK ((status = 'completed') = (completed_at IS NOT NULL))
);

CREATE INDEX mission_attempts_user_updated_idx
  ON mission_attempts (user_id, updated_at DESC);
