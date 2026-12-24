/** Sizes are in points, measured from the top left of the page. */
export interface Box { x: number; y: number; w: number; h: number }
export interface Line extends Box { text: string }
export interface FilePage { w: number; h: number; lines: Line[]; pictures: Box[]; /** Where a second column starts. */ split: number | null }
/** What the uploaded file itself looks like, apart from its words. */
export interface FileFacts {
  kind: string; bytes: number;
  /** Null when the file type does not say. */
  pageCount: number | null;
  /** Only PDFs say where things are. */
  pages: FilePage[];
  tables: number; textBoxes: number; columns: boolean; pictures: number;
  /** Text in a Word header or footer, which some software skips. */
  margin: string;
  /** Web addresses behind words. */
  links: string[];
  /** The text in the order it was read. */
  text: string[];
}
