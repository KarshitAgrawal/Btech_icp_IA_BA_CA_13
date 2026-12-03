import { z } from "zod";
import { occasions, languages, themes } from "../shared/rules.js";
const str = max => z.string().trim().max(max).transform(s => s.replace(/<[^>]*>/g, "").trim());
const day = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]);
export const account = z.object({
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(72)
});
export const register = account.extend({
  name: str(40).refine(Boolean)
});
export const draft = z.object({
  occasion: z.enum(occasions),
  customOccasionLabel: str(60),
  occasionDate: day,
  revealAt: z.string().datetime().nullable(),
  recipient: z.object({
    name: str(40),
    nickname: str(40),
    relation: str(60),
    age: z.number().int().min(0).max(150).optional()
  }),
  from: str(80),
  language: z.enum(languages),
  messages: z.array(str(600)).max(5),
  memories: z.array(z.object({
    title: str(80),
    date: day,
    description: str(300),
    mediaId: str(100)
  })).max(8),
  media: z.array(z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i),
    caption: str(160).default("")
  })).max(17),
  theme: z.object({
    templateId: z.enum(themes.map(t => t.key)),
    accent: z.string().regex(/^#[\da-f]{6}$/i),
    font: z.enum(["Theme default", "Handwriting"]),
    music: z.enum(["Off", "Soft piano", "Music box"]),
    decorations: z.array(str(30)).max(6)
  }),
  settings: z.object({
    wishesWall: z.boolean(),
    showViews: z.boolean()
  }),
  password: z.union([z.literal(""), z.string().min(4).max(72)]).optional()
}).partial().strict();
export const wishBody = z.object({
  name: str(40).refine(Boolean),
  message: str(280).refine(Boolean),
  emoji: str(12).default("")
});
