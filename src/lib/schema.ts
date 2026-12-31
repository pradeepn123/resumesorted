import { z } from "zod";
import { SAMPLE_PHOTOS } from "./sample";
import { FONTS, TEMPLATES } from "./templates";
import { SECTION_TYPES, type FontId, type Resume } from "./types";

const s = (max = 300) => z.string().max(max);
const id = z.string().regex(/^[\w-]{1,40}$/);
const align = z.enum(["left", "center", "right"]), y = z.number().min(-200).max(400);
const item = z.object({ id, title: s(), subtitle: s(), field: s(), location: s(), start: s(60), end: s(60), url: s(500), text: s(12000) });
export const resumeSchema: z.ZodType<Resume> = z.object({
  id, name: s(200), updatedAt: z.number().int().positive(),
  design: z.object({ template: z.enum(TEMPLATES.map((t) => t.id) as [string, ...string[]]), accent: z.string().regex(/^#[0-9a-f]{6}$/i), font: z.enum(Object.keys(FONTS) as [FontId, ...FontId[]]), photo: z.enum(["circle", "rounded", "square", "off"]).optional(), scale: z.number().min(0.5).max(2), spacing: z.number().min(0.2).max(3), photoAt: z.object({ x: align, y, below: z.boolean().optional() }).optional(), textAt: z.object({ x: align, y }).optional(), align: z.record(id, align).optional() }),
  data: z.object({
    basics: z.object({ name: s(), title: s(), email: s(), phone: s(100), location: s(), postcode: s(40), website: s(500), linkedin: s(500), github: s(500), dob: s(60), nationality: s(100), licence: s(100), photo: z.union([z.enum(["", ...SAMPLE_PHOTOS]), z.string().max(200_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)]) }),
    sections: z.array(z.object({ id, type: z.enum(SECTION_TYPES), title: s(), visible: z.boolean(), items: z.array(item).max(80) })).max(40),
    letter: z.object({ job: s(), company: s(), manager: s(), place: s(), date: s(60), greeting: s(), body: s(12000), closing: s(), size: z.number().min(0.5).max(2) }).optional(),
  }),
});
