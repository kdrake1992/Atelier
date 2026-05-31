-- ============================================================================
-- On new message, invoke the notify-on-message Edge Function via pg_net so it can
-- send Expo push notifications. This is a NO-OP unless the function URL is
-- configured (local dev leaves it unset, so chat inserts are unaffected). To
-- enable in production, deploy the function and set the two DB settings, e.g.:
--   alter database postgres set app.settings.notify_url =
--     'https://<project>.supabase.co/functions/v1/notify-on-message';
--   alter database postgres set app.settings.service_key = '<service-role-key>';
-- (or store them in Supabase Vault). Then push fires on every message insert.
-- ============================================================================
create extension if not exists pg_net;

create or replace function public.on_message_notify()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_url text := current_setting('app.settings.notify_url', true);
  v_key text := current_setting('app.settings.service_key', true);
begin
  if v_url is null or v_url = '' then
    return new; -- not configured (e.g. local) → do nothing
  end if;
  perform net.http_post(
    url := v_url,
    body := jsonb_build_object('record', to_jsonb(new)),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || coalesce(v_key, '')
    )
  );
  return new;
end $$;

create trigger trg_message_notify
  after insert on public.messages
  for each row execute function public.on_message_notify();
