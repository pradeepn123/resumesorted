export const PAGE_W = 794;
export const PAGE_H = 1123;
export interface Measured { key: string; keep: boolean; height: number }

/** Fill pages top to bottom. A block marked `keep` never ends a page: it moves with the block after it. */
export function paginate(blocks: Measured[], first: number, rest: number): string[][] {
  const pages: string[][] = [[]];
  let room = first;
  for (let i = 0; i < blocks.length; ) {
    let j = i;
    while (j < blocks.length - 1 && blocks[j].keep) j++;
    const unit = blocks.slice(i, j + 1);
    const h = unit.reduce((n, b) => n + b.height, 0);
    if (h > room && (pages[pages.length - 1].length || (pages.length === 1 && first < rest))) { pages.push([]); room = rest; }
    pages[pages.length - 1].push(...unit.map((b) => b.key));
    room -= h;
    i = j + 1;
  }
  return pages;
}
