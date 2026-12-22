import { z } from "zod";

export const SPEND_BANDS = ["under-500", "500-2k", "2k-10k", "10k-50k", "over-50k"] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];

export const SPEND_BAND_LABEL: Record<SpendBand, string> = {
  "under-500": "Under $500",
  "500-2k": "$500 to $2,000",
  "2k-10k": "$2,000 to $10,000",
  "10k-50k": "$10,000 to $50,000",
  "over-50k": "Over $50,000",
};

export const MAX_TOKEN_CHARS = 4000;

/** The form sends "" for fields left blank; store those as missing. */
const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => v || undefined);

export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  company: optionalText(100),
  role: optionalText(100),
  spendBand: z.enum(SPEND_BANDS).or(z.literal("")).optional().transform((v) => v || undefined),
  /** "report": email me this report. "price-alert": tell me when prices drop. */
  kind: z.enum(["report", "price-alert"]),
  wantsCall: z.boolean().default(false),
  /** The report itself, packed the same way as a public share link. */
  token: z.string().min(1).max(MAX_TOKEN_CHARS),
  /** Honeypot: hidden from people, so only bots fill it in. */
  website: z.string().max(500).optional(),
});

export type Lead = z.infer<typeof leadSchema>;
