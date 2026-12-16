export const COLOURS = [
  {
    name: 'Teal',
    value: 'teal',
    gradient: 'from-teal-600 to-teal-950',
    tab: 'bg-amber-300',
    text: 'text-amber-300',
  },
  {
    name: 'Slate',
    value: 'slate',
    gradient: 'from-slate-600 to-slate-950',
    tab: 'bg-teal-300',
    text: 'text-teal-300',
  },
  {
    name: 'Blue',
    value: 'blue',
    gradient: 'from-blue-600 to-blue-950',
    tab: 'bg-yellow-400',
    text: 'text-yellow-400',
  },
  {
    name: 'Green',
    value: 'green',
    gradient: 'from-green-600 to-green-950',
    tab: 'bg-lime-300',
    text: 'text-lime-300',
  },
  {
    name: 'Pink',
    value: 'pink',
    gradient: 'from-pink-600 to-pink-950',
    tab: 'bg-orange-300',
    text: 'text-orange-300',
  },
  {
    name: 'Purple',
    value: 'purple',
    gradient: 'from-purple-600 to-purple-950',
    tab: 'bg-yellow-300',
    text: 'text-yellow-300',
  },
] as const;

export type Colour = (typeof COLOURS)[number]['value'];

export function getColour(col: Colour) {
  return COLOURS.find((c) => c.value === col) ?? COLOURS[0];
}
