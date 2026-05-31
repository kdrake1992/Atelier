import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useThreadRealtime } from '@/features/chat/hooks/useChatRealtime';
import { useLeaveConversation, useToggleMute } from '@/features/chat/hooks/useGroupActions';
import { useMarkRead } from '@/features/chat/hooks/useMarkRead';
import { useMessages } from '@/features/chat/hooks/useMessages';
import { useSendMessage } from '@/features/chat/hooks/useSendMessage';
import { useThreads } from '@/features/chat/hooks/useThreads';
import { threadTitle, type Message } from '@/features/chat/types';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/stores/session';

export default function ChatThreadScreen() {
  const theme = useTheme();
  const { threadId } = useLocalSearchParams<{ threadId: string }>();
  const conversationId = threadId ?? '';
  const me = useSessionStore((s) => s.session?.user?.id);

  const messages = useMessages(conversationId);
  const send = useSendMessage(conversationId);
  const markRead = useMarkRead();
  const threads = useThreads();
  const router = useRouter();
  const leave = useLeaveConversation();
  const mute = useToggleMute();
  useThreadRealtime(conversationId);

  const [draft, setDraft] = useState('');
  const thread = threads.data?.find((t) => t.conversation_id === conversationId);
  const title = thread ? threadTitle(thread) : 'Chat';
  const isGroup = thread?.type === 'group';

  // Mark read when the thread opens and as new messages arrive.
  const messageCount = messages.data?.length ?? 0;
  useEffect(() => {
    if (conversationId) markRead.mutate(conversationId);
    // markRead is intentionally excluded to avoid a re-subscribe loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, messageCount]);

  function onSend() {
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    send.mutate(body);
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: true, title }} />
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: theme.background }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}>
        {isGroup ? (
          <View style={[styles.groupBar, { borderBottomColor: theme.backgroundElement }]}>
            <ThemedText type="small" themeColor="textSecondary">
              {thread?.member_count} members
            </ThemedText>
            <View style={styles.groupActions}>
              <Pressable onPress={() => mute.mutate({ conversationId, mute: !thread?.is_muted })}>
                <ThemedText type="small" themeColor="textSecondary">
                  {thread?.is_muted ? 'Unmute' : 'Mute'}
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={async () => {
                  await leave.mutateAsync(conversationId);
                  router.back();
                }}>
                <ThemedText type="small" style={{ color: '#e5484d' }}>
                  Leave
                </ThemedText>
              </Pressable>
            </View>
          </View>
        ) : null}
        <FlatList
          inverted
          data={messages.data ?? []}
          keyExtractor={(m) => m.client_msg_id ?? m.id}
          renderItem={({ item }) => <Bubble msg={item} mine={item.sender_id === me} />}
          contentContainerStyle={styles.list}
        />
        <View style={[styles.inputRow, { borderTopColor: theme.backgroundElement }]}>
          <View style={{ flex: 1 }}>
            <TextField
              placeholder="Message…"
              value={draft}
              onChangeText={setDraft}
              onSubmitEditing={onSend}
              returnKeyType="send"
            />
          </View>
          <Button title="Send" onPress={onSend} />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

function Bubble({ msg, mine }: { msg: Message; mine: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.bubbleWrap, mine ? styles.right : styles.left]}>
      <View style={[styles.bubble, { backgroundColor: mine ? '#3c87f7' : theme.backgroundElement }]}>
        <ThemedText style={{ color: mine ? '#ffffff' : theme.text }}>{msg.body}</ThemedText>
      </View>
      {msg.pending ? (
        <ThemedText type="small" themeColor="textSecondary">
          sending…
        </ThemedText>
      ) : msg.failed ? (
        <ThemedText type="small" style={{ color: '#e5484d' }}>
          failed to send
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  groupBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  groupActions: { flexDirection: 'row', gap: 16 },
  list: { padding: 12, gap: 8 },
  bubbleWrap: { maxWidth: '80%', gap: 2, marginVertical: 2 },
  left: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  right: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bubble: { borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12 },
  inputRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
