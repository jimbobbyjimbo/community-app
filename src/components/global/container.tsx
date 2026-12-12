import cx from 'classix';

export function ContainerStd({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cx('max-w-8xl mx-auto w-full px-6 lg:px-8 xl:px-12', className)}>
      {children}
    </div>
  );
}
