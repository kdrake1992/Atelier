import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/Button';
import { Segmented } from '@/components/ui/Segmented';
import { TextField } from '@/components/ui/TextField';
import { signOut } from '@/features/auth/hooks/useAuthActions';
import { AUDIENCE_OPTIONS, EXPERIENCE_LEVELS, GENDER_OPTIONS } from '@/features/profile/constants';
import { useAreaSearch, type Area } from '@/features/profile/hooks/useAreaSearch';
import {
  useCompleteOnboarding,
  type OnboardingHobby,
} from '@/features/profile/hooks/useCompleteOnboarding';
import { useHobbies } from '@/features/profile/hooks/useHobbies';
import { useDebounce } from '@/hooks/use-debounce';
import { useTheme } from '@/hooks/use-theme';
import type { Audience, Gender } from '@/lib/supabase/types';

const USERNAME_RE = /^[A-Za-z0-9_]{3,30}$/;
const TOTAL_STEPS = 5;

function ageFrom(birthdate: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthdate);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const before =
    now.getMonth() < d.getMonth() ||
    (now.getMonth() === d.getMonth() && now.getDate() < d.getDate());
  if (before) age -= 1;
  return age;
}

export default function CreateProfileWizard() {
  const theme = useTheme();
  const complete = useCompleteOnboarding();

  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [genderVisible, setGenderVisible] = useState(false);
  const [area, setArea] = useState<Area | null>(null);
  const [areaQuery, setAreaQuery] = useState('');
  const [hobbies, setHobbies] = useState<OnboardingHobby[]>([]);
  const [whoCanMessage, setWhoCanMessage] = useState<Audience>('everyone');
  const [showInSearch, setShowInSearch] = useState(true);

  const debouncedQuery = useDebounce(areaQuery);
  const areaResults = useAreaSearch(debouncedQuery);
  const hobbyCatalog = useHobbies();

  function toggleHobby(hobbyId: number) {
    setError(null);
    setHobbies((prev) => {
      const exists = prev.find((h) => h.hobby_id === hobbyId);
      if (exists) {
        const next = prev.filter((h) => h.hobby_id !== hobbyId);
        // keep exactly one primary
        if (exists.is_primary && next.length) next[0].is_primary = true;
        return [...next];
      }
      if (prev.length >= 2) return prev; // free tier cap
      return [
        ...prev,
        { hobby_id: hobbyId, experience_level: 3, seriousness: 3, is_primary: prev.length === 0 },
      ];
    });
  }

  function setExperience(hobbyId: number, level: number) {
    setHobbies((prev) =>
      prev.map((h) => (h.hobby_id === hobbyId ? { ...h, experience_level: level } : h)),
    );
  }
  function setSeriousness(hobbyId: number, level: number) {
    setHobbies((prev) =>
      prev.map((h) => (h.hobby_id === hobbyId ? { ...h, seriousness: level } : h)),
    );
  }
  function setPrimary(hobbyId: number) {
    setHobbies((prev) => prev.map((h) => ({ ...h, is_primary: h.hobby_id === hobbyId })));
  }

  function validateStep(): string | null {
    switch (step) {
      case 0:
        if (!USERNAME_RE.test(username)) return 'Username: 3–30 letters, numbers, or underscores.';
        if (displayName.trim().length < 1) return 'Display name is required.';
        return null;
      case 1: {
        const age = ageFrom(birthdate);
        if (age === null) return 'Enter your birthdate as YYYY-MM-DD.';
        if (age < 18) return 'You must be 18 or older to use Atelier.';
        return null;
      }
      case 2:
        if (!area) return 'Pick your general area.';
        return null;
      case 3:
        if (hobbies.length < 1) return 'Choose at least one hobby.';
        return null;
      default:
        return null;
    }
  }

  function next() {
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }
  function back() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function finish() {
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }
    complete.mutate(
      {
        username,
        displayName: displayName.trim(),
        birthdate,
        gender,
        genderVisible,
        areaId: area!.id,
        hobbies,
        whoCanMessage,
        showInSearch,
      },
      { onError: (e) => setError((e as Error).message) },
    );
  }

  const stepTitle = useMemo(
    () =>
      ['Your account', 'About you', 'Where you are', 'Your hobbies', 'Privacy'][step] ?? '',
    [step],
  );

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled">
        <ThemedText type="small" themeColor="textSecondary">
          Step {step + 1} of {TOTAL_STEPS}
        </ThemedText>
        <ThemedText type="subtitle">{stepTitle}</ThemedText>

        {step === 0 && (
          <View style={styles.fields}>
            <TextField
              label="Username"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="e.g. yarn_wizard"
              value={username}
              onChangeText={setUsername}
            />
            <TextField
              label="Display name"
              placeholder="What should people call you?"
              value={displayName}
              onChangeText={setDisplayName}
            />
          </View>
        )}

        {step === 1 && (
          <View style={styles.fields}>
            <TextField
              label="Birthdate (YYYY-MM-DD)"
              placeholder="1995-06-15"
              autoCapitalize="none"
              value={birthdate}
              onChangeText={setBirthdate}
            />
            <ThemedText type="smallBold">Gender (optional)</ThemedText>
            <Segmented options={GENDER_OPTIONS} value={gender} onChange={setGender} />
            <View style={styles.switchRow}>
              <ThemedText type="small">Show my gender on my profile</ThemedText>
              <Switch value={genderVisible} onValueChange={setGenderVisible} />
            </View>
          </View>
        )}

        {step === 2 && (
          <View style={styles.fields}>
            <TextField
              label="Search your city / area"
              placeholder="Start typing a city…"
              autoCapitalize="none"
              value={areaQuery}
              onChangeText={(t) => {
                setAreaQuery(t);
                setArea(null);
              }}
            />
            {area ? (
              <ThemedText type="small">
                Selected: <ThemedText type="smallBold">{area.display_name}</ThemedText>
              </ThemedText>
            ) : null}
            <View>
              {areaResults.data?.map((a) => (
                <Pressable
                  key={a.id}
                  onPress={() => {
                    setArea(a);
                    setAreaQuery(a.display_name);
                  }}
                  style={[styles.areaItem, { borderBottomColor: theme.backgroundElement }]}>
                  <ThemedText type="small">{a.display_name}</ThemedText>
                </Pressable>
              ))}
            </View>
            <ThemedText type="small" themeColor="textSecondary">
              We only store your general area — never your exact location.
            </ThemedText>
          </View>
        )}

        {step === 3 && (
          <View style={styles.fields}>
            <ThemedText type="small" themeColor="textSecondary">
              Pick 1–2 hobbies. (More hobbies unlock with Atelier Plus later.)
            </ThemedText>
            <View style={styles.chipWrap}>
              {hobbyCatalog.data?.map((h) => {
                const selected = hobbies.some((x) => x.hobby_id === h.id);
                return (
                  <Pressable
                    key={h.id}
                    onPress={() => toggleHobby(h.id)}
                    style={[
                      styles.chip,
                      { backgroundColor: selected ? '#3c87f7' : theme.backgroundElement },
                    ]}>
                    <ThemedText type="small" style={{ color: selected ? '#fff' : theme.text }}>
                      {h.display_name}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>

            {hobbies.map((h) => {
              const meta = hobbyCatalog.data?.find((x) => x.id === h.hobby_id);
              return (
                <View key={h.hobby_id} style={styles.hobbyCard}>
                  <View style={styles.switchRow}>
                    <ThemedText type="smallBold">{meta?.display_name}</ThemedText>
                    {hobbies.length > 1 ? (
                      <Pressable onPress={() => setPrimary(h.hobby_id)}>
                        <ThemedText type="small" themeColor={h.is_primary ? 'text' : 'textSecondary'}>
                          {h.is_primary ? '★ Primary' : 'Set primary'}
                        </ThemedText>
                      </Pressable>
                    ) : null}
                  </View>
                  <ThemedText type="small" themeColor="textSecondary">
                    Experience (1 new – 5 expert)
                  </ThemedText>
                  <Segmented
                    options={EXPERIENCE_LEVELS.map((n) => ({ label: String(n), value: n }))}
                    value={h.experience_level}
                    onChange={(lvl) => setExperience(h.hobby_id, lvl)}
                  />
                  <ThemedText type="small" themeColor="textSecondary">
                    Seriousness (1 relaxed – 5 serious)
                  </ThemedText>
                  <Segmented
                    options={EXPERIENCE_LEVELS.map((n) => ({ label: String(n), value: n }))}
                    value={h.seriousness}
                    onChange={(lvl) => setSeriousness(h.hobby_id, lvl)}
                  />
                </View>
              );
            })}
          </View>
        )}

        {step === 4 && (
          <View style={styles.fields}>
            <ThemedText type="smallBold">Who can message me</ThemedText>
            <Segmented options={AUDIENCE_OPTIONS} value={whoCanMessage} onChange={setWhoCanMessage} />
            <View style={styles.switchRow}>
              <ThemedText type="small">Show me in search</ThemedText>
              <Switch value={showInSearch} onValueChange={setShowInSearch} />
            </View>
          </View>
        )}

        {error ? (
          <ThemedText type="small" style={styles.error}>
            {error}
          </ThemedText>
        ) : null}

        <View style={styles.actions}>
          {step > 0 ? <Button title="Back" variant="secondary" onPress={back} /> : null}
          {step < TOTAL_STEPS - 1 ? (
            <Button title="Next" onPress={next} />
          ) : (
            <Button title="Finish" loading={complete.isPending} onPress={finish} />
          )}
        </View>

        <Pressable onPress={() => signOut()} style={styles.signout}>
          <ThemedText type="small" themeColor="textSecondary">
            Sign out
          </ThemedText>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 20, gap: 16, paddingBottom: 48 },
  fields: { gap: 14 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  areaItem: { paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999 },
  hobbyCard: { gap: 8, paddingVertical: 8 },
  error: { color: '#e5484d' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  signout: { alignItems: 'center', paddingVertical: 12 },
});
