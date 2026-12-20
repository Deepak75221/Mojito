export interface NavLink {
  href: `#${string}`
  label: string
}

export const NAV_LINKS: readonly NavLink[] = [
  { href: '#film', label: 'The film' },
  { href: '#recipe', label: 'Recipe' },
  { href: '#method', label: 'Method' },
]

export interface Ingredient {
  id: string
  name: string
  amount: string
  note: string
  /** Index into STORY_CHAPTERS for the film still that shows it. */
  stillChapter: number
}

/** Quantities for one 350 ml highball. */
export const INGREDIENTS: readonly Ingredient[] = [
  { id: 'lime', name: 'Lime', amount: '½ lime', note: 'Cut into four wedges.', stillChapter: 1 },
  { id: 'mint', name: 'Mint', amount: '10–12 leaves', note: 'Plus one sprig to finish.', stillChapter: 2 },
  { id: 'sugar', name: 'Cane sugar', amount: '2 tsp', note: 'Or 20 ml simple syrup.', stillChapter: 5 },
  { id: 'ice', name: 'Ice', amount: 'A full glass', note: 'Cubed or crushed.', stillChapter: 3 },
  { id: 'soda', name: 'Soda water', amount: '120 ml', note: 'As cold as you can get it.', stillChapter: 4 },
]

export interface MethodStep {
  title: string
  body: string
}

export const METHOD: readonly MethodStep[] = [
  {
    title: 'Press',
    body: 'Muddle the lime wedges and sugar in the glass until the sugar dissolves. Add the mint and press three or four times, just enough to bruise it.',
  },
  { title: 'Fill', body: 'Pack the glass to the top with ice.' },
  {
    title: 'Top',
    body: 'Pour the soda water over the ice, then lift once from the bottom with a bar spoon so the lime and mint rise through the glass.',
  },
  {
    title: 'Finish',
    body: 'Clap the mint sprig once between your palms to release its oils, and set it in the glass with a lime wheel.',
  },
]
