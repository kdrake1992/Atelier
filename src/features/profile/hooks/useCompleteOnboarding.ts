import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase/client';
import type { Audience, Gender } from '@/lib/supabase/types';

export type OnboardingHobby = {
  hobby_id: number;
  experience_level: number;
  is_primary: boolean;
  seriousness: number;
};

export type CompleteOnboardingInput = {
  username: string;
  displayName: string;
  birthdate: string; // YYYY-MM-DD
  gender: Gender | null;
  genderVisible: boolean;
  areaId: number;
  hobbies: OnboardingHobby[];
  whoCanMessage: Audience;
  showInSearch: boolean;
};

export function useCompleteOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CompleteOnboardingInput) => {
      const { error } = await supabase.rpc('complete_onboarding', {
        p_username: input.username,
        p_display_name: input.displayName,
        p_birthdate: input.birthdate,
        // The function/column accept NULL (gender is optional); the generated type
        // marks the arg non-null, so cast — passing null at runtime is valid.
        p_gender: input.gender as Gender,
        p_gender_visible: input.genderVisible,
        p_area_id: input.areaId,
        p_hobbies: input.hobbies,
        p_who_can_message: input.whoCanMessage,
        p_show_in_search: input.showInSearch,
      });
      if (error) throw error;
    },
    // Refresh the onboarding/profile queries so the auth gate advances into the app.
    onSuccess: () => queryClient.invalidateQueries(),
  });
}
