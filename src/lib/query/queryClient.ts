import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Central query-key factory so cache reads/writes (incl. realtime) stay consistent.
export const queryKeys = {
  session: ['session'] as const,
  myProfile: (id?: string) => ['profile', 'me', id] as const,
  profile: (idOrUsername?: string) => ['profile', idOrUsername] as const,
  hobbies: ['hobbies'] as const,
  community: (hobbyId?: number) => ['community', hobbyId] as const,
  boardSections: (communityId?: number) => ['boardSections', communityId] as const,
  hobbyTerms: (hobbyId?: number) => ['hobbyTerms', hobbyId] as const,
  boardPosts: (communityId?: number, sectionId?: number | null) =>
    ['boardPosts', communityId, sectionId ?? 'all'] as const,
  threads: ['threads'] as const,
  messages: (conversationId: string) => ['messages', conversationId] as const,
  unreadCounts: ['unreadCounts'] as const,
};
