type RevealBounds = {
  top: number;
  bottom: number;
  gridTop: number;
  gridBottom: number;
  contentBottom: number;
  detailsBottom: number;
};

/** Smallest useful scroll, retaining the folder controls whenever possible. */
export function aipackScrollDelta({ top, bottom, gridTop, gridBottom, contentBottom, detailsBottom }: RevealBounds): number {
  const tolerance = 8;
  const gridHeight = Math.max(0, gridBottom - gridTop);
  const minimumVisible = Math.min(gridHeight, Math.max(64, gridHeight * .65), (bottom - top) * .4);
  const preserveLimit = gridBottom - (top + minimumVisible);
  const desired = contentBottom - bottom;
  // If the user has already scrolled enough, do not move the page.
  if (desired <= tolerance && preserveLimit >= -tolerance) return 0;
  // Restore enough of the folder row if it has drifted above the usable viewport.
  if (preserveLimit < 0) return preserveLimit < -tolerance ? preserveLimit : 0;
  // When the entire card fits with the folder row, show it; otherwise expose
  // the inclusions heading and the first items without hiding the controls.
  const wholeCardFits = detailsBottom - gridTop <= bottom - top;
  const target = Math.max(0, (wholeCardFits ? detailsBottom : contentBottom) - bottom);
  const fullRowLimit = Math.max(0, gridTop - top);
  const delta = target <= fullRowLimit ? target : Math.min(target, preserveLimit);
  return delta > tolerance ? delta : 0;
}
