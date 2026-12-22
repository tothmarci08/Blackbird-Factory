/**
 * Picking a card pins the neck to the top of the window, which can cover the card itself.
 * This waits for that to happen, then scrolls just enough to show the card again.
 * The space for the neck is the card's scroll-margin-top in explore.css.
 */
export function keepInView(card: Element): void {
  requestAnimationFrame(() => card.scrollIntoView({ block: 'nearest' }))
}
