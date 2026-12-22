export const COLOURS = [
  {
    name: 'Teal',
    value: 'teal',
    gradient: 'from-teal-600 to-teal-950 dark:from-teal-800',
    tab: 'bg-amber-300',
    button: 'bg-amber-500 border-amber-500 hover:bg-amber-600 text-zinc-900',
    text: 'text-amber-300',
    base: 'text-zinc-100',
  },
  {
    name: 'Slate',
    value: 'slate',
    gradient: 'from-slate-600 to-slate-950 dark:from-slate-800',
    tab: 'bg-teal-300',
    button: 'bg-teal-500 border-teal-500 hover:bg-teal-600 text-white',
    text: 'text-teal-300',
    base: 'text-zinc-100',
  },
  {
    name: 'Blue',
    value: 'blue',
    gradient: 'from-blue-600 to-blue-950 dark:from-blue-800',
    tab: 'bg-yellow-400',
    button: 'bg-yellow-500 border-yellow-500 hover:bg-yellow-600 text-zinc-900',
    text: 'text-yellow-400',
    base: 'text-zinc-100',
  },
  {
    name: 'Green',
    value: 'green',
    gradient: 'from-green-600 to-green-950 dark:from-green-800',
    tab: 'bg-lime-300',
    button: 'bg-lime-500 border-lime-500 hover:bg-lime-600 text-zinc-900',
    text: 'text-lime-300',
    base: 'text-zinc-100',
  },
  {
    name: 'Pink',
    value: 'pink',
    gradient: 'from-pink-600 to-pink-950 dark:from-pink-800',
    tab: 'bg-orange-300',
    button: 'bg-orange-500 border-orange-500 hover:bg-orange-600 text-zinc-900',
    text: 'text-orange-300',
    base: 'text-zinc-100',
  },
  {
    name: 'Purple',
    value: 'purple',
    gradient: 'from-purple-600 to-purple-950 dark:from-purple-800',
    tab: 'bg-yellow-300',
    button: 'bg-yellow-500 border-yellow-500 hover:bg-yellow-600 text-zinc-900',
    text: 'text-yellow-300',
    base: 'text-zinc-100',
  },
  {
    name: 'Black',
    value: 'black',
    gradient: 'from-neutral-800 to-black dark:from-neutral-950',
    tab: 'bg-yellow-300',
    button: 'bg-yellow-500 border-yellow-500 hover:bg-yellow-600 text-black',
    text: 'text-yellow-300',
    base: 'text-zinc-100',
  },
  {
    name: 'White',
    value: 'white',
    gradient: 'from-neutral-200 to-white dark:from-neutral-300 dark:to-neutral-200',
    tab: 'bg-black',
    button: 'bg-neutral-800 border-neutral-800 hover:bg-black text-white',
    text: 'text-neutral-800',
    base: 'text-zinc-800',
  },
] as const;

export type Colour = (typeof COLOURS)[number]['value'];

export function getColour(col: string) {
  return COLOURS.find((c) => c.value === col) ?? COLOURS[0];
}
