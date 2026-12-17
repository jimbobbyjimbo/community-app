import cx from 'classix';

export function ContainerStd({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cx('max-w-8xl mx-auto w-full px-2 md:px-4 lg:px-6 xl:px-8', className)}>
      {children}
    </div>
  );
}
