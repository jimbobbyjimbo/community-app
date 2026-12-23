import { CircleCheck, CircleExclamation } from '../icons';

function AlertMessage() {
  return (
    <div
      role="alert"
      className="flex w-full items-center justify-center rounded-md bg-red-200 px-6 py-3 text-red-700"
    >
      <CircleExclamation ariaHidden className="size-6 text-red-600" />
      <span className="ml-2">That link is invalid or has expired.</span>
    </div>
  );
}

function SuccessMessage() {
  return (
    <div className="flex w-full items-center justify-center rounded-md bg-green-200 px-6 py-3 text-green-900">
      <CircleCheck ariaHidden className="size-6 text-green-600" />
      <span className="ml-2">Email confirmed. You can now sign in.</span>
    </div>
  );
}

export async function SignInNotice({ props }: { props: PageProps<'/auth/sign-in'> }) {
  const { verified, error } = await props.searchParams;
  // Check error first: a failed link has both
  if (error) return <AlertMessage />;
  if (verified) return <SuccessMessage />;
  return null;
}
