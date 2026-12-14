export type Colour = 'teal' | 'slate' | 'blue' | 'green' | 'pink' | 'purple';

export function ColourGradient(col: Colour) {
  switch (col) {
    case 'teal':
      return 'from-teal-600 to-teal-950';
    case 'slate':
      return 'from-slate-600 to-slate-950';
    case 'blue':
      return 'from-blue-600 to-blue-950';
    case 'green':
      return 'from-green-600 to-green-950';
    case 'pink':
      return 'from-pink-600 to-pink-950';
    case 'purple':
      return 'from-purple-600 to-purple-950';
    default:
      return 'from-teal-600 to-teal-950';
  }
}

export function ColourTab(col: Colour) {
  switch (col) {
    case 'teal':
      return { tab: 'bg-amber-300', text: 'bg-amber-300' };
    case 'slate':
      return { tab: 'bg-teal-300', text: 'text-teal-300' };
    case 'blue':
      return { tab: 'bg-yellow-400', text: 'text-yellow-400' };
    case 'green':
      return { tab: 'bg-lime-300', text: 'text-lime-300' };
    case 'pink':
      return { tab: 'bg-orange-300', text: 'text-orange-300' };
    case 'purple':
      return { tab: 'bg-yellow-300', text: 'text-yellow-300' };
    default:
      return { tab: 'bg-amber-300', text: 'bg-amber-300' };
  }
}
