// Supabase Edge Function (Deno runtime) — sends an Expo push notification to a
// new message's recipients. Invoked by the on_message_notify DB trigger (pg_net)
// on insert into public.messages. NOTE: this runs on Deno, not in the app bundle,
// so it's excluded from the app's TypeScript check.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {
  try {
    const payload = await req.json();
    const message = payload.record ?? payload;
    if (!message?.conversation_id || !message?.sender_id) {
      return new Response('ignored', { status: 200 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    // Recipients = active participants, minus the sender, minus muted.
    const { data: participants } = await supabase
      .from('conversation_participants')
      .select('profile_id, is_muted, left_at')
      .eq('conversation_id', message.conversation_id);

    const recipientIds = (participants ?? [])
      .filter((p) => p.profile_id !== message.sender_id && !p.is_muted && !p.left_at)
      .map((p) => p.profile_id);
    if (recipientIds.length === 0) return new Response('no recipients', { status: 200 });

    const [{ data: sender }, { data: conversation }, { data: tokens }] = await Promise.all([
      supabase.from('profiles').select('display_name').eq('id', message.sender_id).single(),
      supabase.from('conversations').select('type, title').eq('id', message.conversation_id).single(),
      supabase.from('push_tokens').select('token').in('profile_id', recipientIds),
    ]);

    const pushTokens = (tokens ?? []).map((t) => t.token).filter(Boolean);
    if (pushTokens.length === 0) return new Response('no tokens', { status: 200 });

    const senderName = sender?.display_name ?? 'Someone';
    const isGroup = conversation?.type === 'group';
    const title = isGroup ? (conversation?.title ?? 'Group chat') : senderName;
    const preview = (message.body ?? '[image]').slice(0, 180);
    const body = isGroup ? `${senderName}: ${preview}` : preview;

    const expoMessages = pushTokens.map((to) => ({
      to,
      title,
      body,
      sound: 'default',
      data: { conversationId: message.conversation_id },
    }));

    // Expo Push API accepts up to 100 messages per request.
    let sent = 0;
    for (let i = 0; i < expoMessages.length; i += 100) {
      await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expoMessages.slice(i, i + 100)),
      });
      sent += Math.min(100, expoMessages.length - i);
    }

    return new Response(JSON.stringify({ sent }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
