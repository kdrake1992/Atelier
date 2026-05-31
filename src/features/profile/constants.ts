import type { Audience, Gender } from '@/lib/supabase/types';

export const GENDER_OPTIONS: readonly { label: string; value: Gender }[] = [
  { label: 'Female', value: 'female' },
  { label: 'Male', value: 'male' },
  { label: 'Non-binary', value: 'non_binary' },
  { label: 'Other', value: 'other' },
  { label: 'Prefer not to say', value: 'prefer_not_to_say' },
];

export const AUDIENCE_OPTIONS: readonly { label: string; value: Audience }[] = [
  { label: 'Everyone', value: 'everyone' },
  { label: 'Followers', value: 'followers' },
  { label: 'No one', value: 'nobody' },
];

export const EXPERIENCE_LEVELS = [1, 2, 3, 4, 5] as const;
