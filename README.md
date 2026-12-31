# ResumeSorted

A resume builder for everyone, built with Next.js, TypeScript and Tailwind CSS.

    npm install
    npm run dev      # http://localhost:3002
    npm test         # importer, page layout and checks
    npm run build

## Where things are

| Path | What it does |
| --- | --- |
| `src/lib/site.ts` | Site name and tagline |
| `src/lib/types.ts` | The resume data model |
| `src/lib/templates.ts` | The 28 templates; add one here |
| `src/lib/letter.ts` | Cover letters: examples, and the first version made without AI |
| `src/app/resume.css` | How resumes look, on screen and in the PDF |
| `src/lib/paginate.ts` | Splits content across A4 pages |
| `src/lib/parse/` | Reads PDF, DOCX, DOC, XLSX, XLS, ODS, CSV, TXT and MD |
| `src/lib/check.ts` | The score and the job ad comparison |
| `src/lib/store.ts` | Saved resumes and undo |
| `src/lib/server/` | Database, accounts and email |
| `src/lib/sync.ts` | Keeps the browser and the account in step |
| `src/lib/ai.ts`, `src/lib/server/ai.ts` | AI writing: limits, instructions and model |
| `src/lib/plans.ts` | Prices |
| `src/lib/phrases.ts` | Ready-made phrases for each job |
| `src/components/create/` | The step-by-step form |
| `src/components/builder/` | The editor |

## Good to know

- Visitors can start without an account; their resumes stay in the browser and move into the account when they sign up.
- On your computer the database lives in `.data/`. Do not delete that folder unless you want to lose local accounts.
- Imported files are read in memory by `/api/parse` and never stored. The limit is 4 MB.
- Scanned PDFs are rejected with an explanation, because there is no text recognition.
- PDF export uses the browser's print window, so the text stays selectable.

## Going live

See [DEPLOY.md](DEPLOY.md).
