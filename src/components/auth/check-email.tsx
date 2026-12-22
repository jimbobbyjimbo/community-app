export async function CheckEmail({ props }: { props: PageProps<'/auth/check-email'> }) {
  const { type } = await props.searchParams;

  if (type === 'create')
    return (
      <div className="space-y-2">
        <h2 className="text-center text-3xl font-black text-yellow-400 sm:text-4xl lg:text-6xl">
          Account created!
        </h2>
        <p className="text-center text-base sm:text-lg lg:text-xl">
          Please check your email for a verification link to confirm your account.
        </p>
      </div>
    );
  if (type === 'reset')
    return (
      <div className="space-y-2">
        <h2 className="text-center text-3xl font-black text-yellow-400 sm:text-4xl lg:text-6xl">
          Password reset sent
        </h2>
        <p className="text-center text-base sm:text-lg lg:text-xl">
          Please check your email for a verification link to reset your password.
        </p>
      </div>
    );

  return (
    <div className="space-y-2">
      <h2 className="text-center text-3xl font-black text-yellow-400 sm:text-4xl lg:text-6xl">
        Check your email
      </h2>
      <p className="text-center text-base sm:text-lg lg:text-xl">
        Please check your email for a link.
      </p>
    </div>
  );
}
