import { formatDistanceToNowStrict } from 'date-fns';

export function timeAgo(iso?: string | null): string {
  if (!iso) return '';
  try {
    return formatDistanceToNowStrict(new Date(iso), { addSuffix: true });
  } catch {
    return '';
  }
}
