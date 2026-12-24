import { templateWorkbook } from "@/lib/parse/sheet";
export const dynamic = "force-static";
export function GET() {
  return new Response(templateWorkbook() as BodyInit, { headers: { "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "content-disposition": 'attachment; filename="resume-template.xlsx"' } });
}
