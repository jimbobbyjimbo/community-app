'use client';

import { Toast } from '@base-ui/react';
import cx from 'classix';

function ToastList() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      className={cx(
        'toast-root absolute right-0 mx-auto w-full rounded-md border bg-white text-zinc-800 shadow-lg dark:bg-zinc-800 dark:text-white dark:shadow-none',
        toast.type === 'error'
          ? 'border-red-600 dark:border-red-400'
          : 'border-zinc-300 dark:border-zinc-700',
      )}
    >
      <Toast.Content className="toast-content flex flex-col items-start justify-between gap-4 overflow-hidden">
        <div className="flex w-full items-center justify-between p-4">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Toast.Title
              className={cx(
                'text-lg font-semibold',
                toast.type === 'error'
                  ? 'text-red-900 dark:text-red-300'
                  : 'text-zinc-900 dark:text-white',
              )}
            />
            <Toast.Description className="text-sm" />
          </div>
          <Toast.Close
            className={cx(
              'flex shrink-0 cursor-pointer items-center justify-center rounded-md border px-3 py-1.5 font-semibold whitespace-nowrap',
              toast.type === 'error'
                ? 'border-red-600 bg-red-100 text-red-600 hover:bg-red-200 hover:text-red-900 dark:border-red-400 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-950/50 dark:hover:text-white'
                : 'border-zinc-600 bg-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-800 dark:border-zinc-400 dark:text-zinc-400 dark:hover:bg-black/30 dark:hover:text-white/15',
            )}
          >
            Dismiss
          </Toast.Close>
        </div>
      </Toast.Content>
      <div className={cx('timer-bar', toast.type === 'error' ? 'bg-red-600' : 'bg-blue-600')} />
    </Toast.Root>
  ));
}

export function ToastProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Toast.Provider>
      {children}
      <Toast.Portal>
        <Toast.Viewport className="toast-viewport">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
