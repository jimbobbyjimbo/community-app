import { Footer } from '@/components/feed/footer';
import { ContainerStd } from '@/components/global/container';

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-screen bg-linear-to-br from-teal-800 to-blue-950">
      <div className="flex h-dvh flex-col gap-2 p-2 text-zinc-100 md:p-6 lg:gap-4 lg:p-8">
        <div className="flex min-h-0 flex-1 gap-2 lg:gap-4">{children}</div>
        <ContainerStd>
          <Footer />
        </ContainerStd>
      </div>
    </div>
  );
}
