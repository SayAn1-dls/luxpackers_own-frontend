/** Letter widths of Anybody Black in thousandths of the font size, measured in a browser with kerning off, A to Z then a space and "?". */
const WIDTHS: [stretch: number, widths: number[]][] = [
  [50, [380, 372, 371, 371, 251, 250, 373, 372, 187, 369, 383, 254, 605, 481, 369, 373, 369, 376, 375, 311, 373, 386, 609, 404, 399, 255, 100, 391]],
  [75, [584, 553, 549, 549, 429, 407, 563, 561, 269, 548, 543, 404, 805, 675, 559, 538, 559, 550, 556, 500, 564, 569, 859, 579, 585, 440, 181, 545]],
  [100, [787, 734, 727, 728, 607, 564, 753, 750, 350, 728, 704, 553, 1006, 869, 749, 703, 749, 725, 737, 690, 755, 751, 1110, 753, 771, 626, 263, 700]],
  [125, [991, 916, 906, 906, 784, 720, 944, 939, 432, 907, 864, 703, 1207, 1064, 940, 868, 940, 899, 919, 879, 946, 934, 1360, 928, 957, 812, 344, 854]],
  [150, [1195, 1097, 1084, 1085, 962, 877, 1134, 1128, 513, 1087, 1025, 853, 1408, 1258, 1130, 1033, 1130, 1074, 1100, 1069, 1137, 1116, 1610, 1102, 1143, 998, 425, 1009]],
];
const ORDER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ ?";

const ems = (text: string, row: number[]) =>
  [...text.toUpperCase()].reduce((sum, c) => sum + (row[ORDER.indexOf(c)] ?? row[0]), 0) / 1000;

/** Size (in % of the container's width) and stretch that make `text` fill the line without growing taller than `cap`. */
export function fit(text: string, cap: number, full = 99): { size: number; stretch: number } {
  const round = (n: number) => Math.floor(n * 100) / 100;
  let previous = { stretch: WIDTHS[0][0], em: ems(text, WIDTHS[0][1]) };
  if (full / previous.em <= cap) return { size: round(full / previous.em), stretch: previous.stretch };
  const wanted = full / cap;
  for (const [stretch, row] of WIDTHS.slice(1)) {
    const em = ems(text, row);
    if (em >= wanted) {
      const part = (wanted - previous.em) / (em - previous.em);
      return { size: cap, stretch: round(previous.stretch + part * (stretch - previous.stretch)) };
    }
    previous = { stretch, em };
  }
  return { size: round(full / previous.em), stretch: previous.stretch };
}

/** How far along the container (in %) the middle of letter `index` sits, for text laid out with `fit`. */
export function share(text: string, index: number, { size, stretch }: { size: number; stretch: number }): number {
  const upper = WIDTHS.findIndex(([s]) => s >= stretch), [s1, high] = WIDTHS[upper], [s0, low] = WIDTHS[Math.max(0, upper - 1)];
  const part = s1 === s0 ? 1 : (stretch - s0) / (s1 - s0);
  const at = (t: string) => ems(t, low) + (ems(t, high) - ems(t, low)) * part;
  return Math.round((at(text.slice(0, index)) + at(text[index]) / 2) * size * 100) / 100;
}
