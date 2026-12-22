import * as v from 'valibot';

export const WaitlistSchema = v.object({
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

export type WaitlistOutput = v.InferOutput<typeof WaitlistSchema>;
export type WaitlistInput = v.InferInput<typeof WaitlistSchema>;

export type WaitlistActionState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<'email' | 'type', [string, ...string[]]>>;
} | null;

export const SignInSchema = v.object({
  email: v.pipe(
    v.string(),
    v.trim(),
    v.toLowerCase(),
    v.nonEmpty('Please enter your email.'),
    v.email('Please enter a valid email address.'),
  ),
  password: v.pipe(
    v.string(),
    v.nonEmpty('Please enter your password.'),
    v.minLength(8, 'Your password is made of more than 8 characters.'),
    v.maxLength(128, 'This is too long.'),
  ),
});

export type SignInInput = v.InferInput<typeof SignInSchema>;
export type SignInOutput = v.InferOutput<typeof SignInSchema>;

export type SignInActionState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<'email' | 'password', [string, ...string[]]>>;
} | null;

export const SignUpSchema = v.object({
  name: v.pipe(
    v.string(),
    v.nonEmpty('Please enter your name.'),
    v.minLength(2, 'Name must be at least 2 characters long.'),
  ),
  email: v.pipe(
    v.string(),
    v.nonEmpty('Please enter your email.'),
    v.email('Please enter a valid email address.'),
  ),
  password: v.pipe(
    v.string(),
    v.nonEmpty('Please enter your password.'),
    v.minLength(8, 'Your password must have more than 8 characters.'),
    v.maxLength(128, 'Your password must be less than 128 characters.'),
  ),
});

export type SignUpInput = v.InferInput<typeof SignUpSchema>;
export type SignUpOutput = v.InferOutput<typeof SignUpSchema>;

export type SignUpActionState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<'name' | 'email' | 'password', [string, ...string[]]>>;
} | null;

export const VerifySchema = v.object({
  otp: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty('Please enter your verification code.'),
    v.length(6, 'The verification code needs to be 6 digits.'),
  ),
});

export type VerifyInput = v.InferInput<typeof VerifySchema>;
export type VerifyOutput = v.InferOutput<typeof VerifySchema>;

export type VerifyActionState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<'otp', [string, ...string[]]>>;
} | null;

export const ForgotPasswordSchema = v.object({
  email: v.pipe(
    v.string(),
    v.trim(),
    v.toLowerCase(),
    v.nonEmpty('Please enter your email.'),
    v.email('Please enter a valid email address.'),
  ),
});

export type ForgotInput = v.InferInput<typeof ForgotPasswordSchema>;
export type ForgotOutput = v.InferOutput<typeof ForgotPasswordSchema>;

export type ForgotActionState = {
  ok?: boolean;
  message?: string;
  errors?: Partial<Record<'email', [string, ...string[]]>>;
} | null;

export const ResetPasswordSchema = v.object({
  password: v.pipe(
    v.string(),
    v.nonEmpty('Please enter a new password.'),
    v.minLength(8, 'Your password must be at least 8 characters.'),
    v.maxLength(128, 'Your password must be 128 characters or fewer.'),
  ),
});

export type ResetOutput = v.InferOutput<typeof ResetPasswordSchema>;
