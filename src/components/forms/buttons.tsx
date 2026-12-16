export type ButtonProps = {
  type: 'button' | 'submit';
  label: string;
  disabled?: boolean;
  onClick: (event: React.MouseEvent) => void;
};

export function PrimaryBttn({ type, label, disabled, onClick }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center rounded-md border border-teal-600 bg-teal-600 px-2 py-1 text-xs font-medium text-white transition-colors duration-200 ease-in-out hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-500 dark:focus-visible:outline-indigo-400"
    >
      {label}
    </button>
  );
}

export function SecondaryBttn({ type, label, disabled, onClick }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center rounded-md border border-pink-600 bg-pink-600 px-2 py-1 text-xs font-medium text-white transition-colors duration-200 ease-in-out hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm dark:border-pink-400 dark:bg-pink-400 dark:text-zinc-950 dark:hover:bg-pink-500 dark:focus-visible:outline-indigo-400"
    >
      {label}
    </button>
  );
}

export function GhostBttn({ type, label, disabled, onClick }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center rounded-md border border-zinc-500 bg-transparent px-2 py-1 text-xs font-medium text-zinc-500 transition-colors duration-200 ease-in-out hover:border-zinc-800 hover:bg-black/12 hover:text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-60 sm:px-3 sm:py-1.5 sm:text-sm dark:border-zinc-400 dark:text-zinc-400 dark:hover:border-white dark:hover:bg-black/30 dark:hover:text-white dark:focus-visible:outline-indigo-400"
    >
      {label}
    </button>
  );
}
