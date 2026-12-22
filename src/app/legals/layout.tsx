import { Footer } from '@/components/feed/footer';
import { ContainerStd } from '@/components/global/container';

export default async function LegalsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <div className="relative z-10">
        <div className="flex flex-col gap-2 p-2 text-zinc-100 md:p-6 lg:gap-4 lg:p-8">
          <ContainerStd>
            {children}
            <Footer />
          </ContainerStd>
        </div>
      </div>
      <div className="fixed inset-0 z-0 bg-linear-to-br from-teal-800 to-blue-950" />
    </div>
  );
}
