-- TrackSphere Plan Catalog Seed Data (INR defaults)
INSERT INTO plans (id, name, monthly_inr, entitlements) VALUES
  ('free', 'Free', 0, '{"devices":1,"history_days":3,"zones":2,"storage_mb":100,"screen_share_min_day":0}'::jsonb),
  ('basic', 'Basic', 149, '{"devices":2,"history_days":15,"zones":10,"storage_mb":1024,"screen_share_min_day":0}'::jsonb),
  ('premium', 'Premium', 349, '{"devices":5,"history_days":90,"zones":50,"storage_mb":5120,"screen_share_min_day":30}'::jsonb),
  ('ultra', 'Ultra', 699, '{"devices":10,"history_days":365,"zones":200,"storage_mb":25600,"screen_share_min_day":120}'::jsonb),
  ('business', 'Business', 1499, '{"devices":10,"history_days":null,"zones":null,"storage_mb":null,"screen_share_min_day":120,"work_hours_enforced":true}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO roles (id, description) VALUES
  ('personal', 'Individual device owner with exclusive access to personal archives'),
  ('family_member', 'Invited member of a family circle sharing selected telemetry'),
  ('guardian', 'Verified guardian using disclosed supervision APIs'),
  ('support_agent', 'Read-only metadata support agent; no raw location or archive access'),
  ('org_manager', 'Department manager scoped to work-hour fleet status'),
  ('org_admin', 'Enterprise admin; cannot read employee personal archives'),
  ('platform_admin', 'MFA-protected platform operator; aggregate metrics by default')
ON CONFLICT (id) DO NOTHING;
