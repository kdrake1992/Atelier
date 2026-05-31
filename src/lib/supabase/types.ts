import type { Database } from './database.types';

// Convenience aliases over the generated DB types.
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type Enums<T extends keyof Database['public']['Enums']> =
  Database['public']['Enums'][T];

export type Gender = Enums<'gender_t'>;
export type Audience = Enums<'audience_t'>;
