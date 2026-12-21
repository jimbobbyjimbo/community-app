export const COLOURS = [
  {
    name: 'Teal',
    value: 'teal',
    gradient: 'from-teal-600 to-teal-950',
    tab: 'bg-amber-300',
    button: 'bg-amber-500 border-amber-500 hover:bg-amber-600 text-zinc-900',
    text: 'text-amber-300',
  },
  {
    name: 'Slate',
    value: 'slate',
    gradient: 'from-slate-600 to-slate-950',
    tab: 'bg-teal-300',
    button: 'bg-teal-500 border-teal-500 hover:bg-teal-600 text-white',
    text: 'text-teal-300',
  },
  {
    name: 'Blue',
    value: 'blue',
    gradient: 'from-blue-600 to-blue-950',
    tab: 'bg-yellow-400',
    button: 'bg-yellow-500 border-yellow-500 hover:bg-yellow-600 text-zinc-900',
    text: 'text-yellow-400',
  },
  {
    name: 'Green',
    value: 'green',
    gradient: 'from-green-600 to-green-950',
    tab: 'bg-lime-300',
    button: 'bg-lime-500 border-lime-500 hover:bg-lime-600 text-zinc-900',
    text: 'text-lime-300',
  },
  {
    name: 'Pink',
    value: 'pink',
    gradient: 'from-pink-600 to-pink-950',
    tab: 'bg-orange-300',
    button: 'bg-orange-500 border-orange-500 hover:bg-orange-600 text-zinc-900',
    text: 'text-orange-300',
  },
  {
    name: 'Purple',
    value: 'purple',
    gradient: 'from-purple-600 to-purple-950',
    tab: 'bg-yellow-300',
    button: 'bg-yellow-500 border-yellow-500 hover:bg-yellow-600 text-zinc-900',
    text: 'text-yellow-300',
  },
  {
    name: 'Black',
    value: 'black',
    gradient: 'from-neutral-800 to-black',
    tab: 'bg-yellow-300',
    button: 'bg-yellow-500 border-yellow-500 hover:bg-yellow-600 text-black',
    text: 'text-yellow-300',
  },
  {
    name: 'White',
    value: 'white',
    gradient: 'from-white to-zinc-200',
    tab: 'bg-teal-600',
    button: 'bg-teal-700 border-teal-700 hover:bg-teal-800 text-white',
    text: 'text-teal-600',
  },
] as const;

export type Colour = (typeof COLOURS)[number]['value'];

export function getColour(col: string) {
  return COLOURS.find((c) => c.value === col) ?? COLOURS[0];
}
