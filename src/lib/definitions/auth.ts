import * as v from 'valibot';

export const waitlistSchema = v.object({
  email: v.pipe(
    v.string(),
    v.trim(),
    v.toLowerCase(),
    v.email('Please enter a valid email address.'),
  ),
  type: v.pipe(
    v.string(),
    v.values(['expert', 'citizen'], 'Please select a membership type.'),
    v.nonEmpty(),
  ),
});

export type WaitlistData = v.InferOutput<typeof waitlistSchema>;

export type WaitlistActionState = {
  ok?: boolean;
  message?: string;
  valErrors?: Partial<Record<'email' | 'type', [string, ...string[]]>>;
} | null;
