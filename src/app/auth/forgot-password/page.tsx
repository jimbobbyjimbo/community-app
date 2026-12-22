import { AuthFrame } from '@/components/auth/auth-frame';
import { ForgotForm } from '@/components/auth/forgot-password';

export default function ForgotPasswordPage() {
  return (
    <AuthFrame>
      <ForgotForm />
      <p className="text-sm">If your email is on our system, we will send you a reset link.</p>
    </AuthFrame>
  );
}
