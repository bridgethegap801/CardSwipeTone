import { z } from "zod";

export const trackDataSchema = z.object({
  track1: z.object({
    enabled: z.boolean().default(false),
    data: z.string().max(79).default(""),
    bitRate: z.enum(["75", "210"]).default("210"),
    encoding: z.enum(["alpha", "numeric"]).default("alpha"),
  }),
  track2: z.object({
    enabled: z.boolean().default(false),
    data: z.string().max(40).default(""),
    bitRate: z.enum(["75", "210"]).default("75"),
    encoding: z.enum(["numeric"]).default("numeric"),
  }),
  track3: z.object({
    enabled: z.boolean().default(false),
    data: z.string().max(107).default(""),
    bitRate: z.enum(["75", "210"]).default("210"),
    encoding: z.enum(["numeric"]).default("numeric"),
  }),
});

export const audioSettingsSchema = z.object({
  direction: z.enum(["forward", "reverse", "both"]).default("forward"),
  format: z.enum(["wav", "mp3"]).default("wav"),
  sampleRate: z.enum(["11025", "22050", "44100"]).default("44100"),
  quality: z.enum(["clean", "realistic", "noisy"]).default("realistic"),
  volume: z.number().min(0).max(100).default(75),
});

export const generatedFileSchema = z.object({
  name: z.string(),
  size: z.number(),
  duration: z.number(),
  blob: z.instanceof(Blob),
  url: z.string(),
  track: z.string(),
  direction: z.string(),
});

// Credit card schemas
export const creditCardSchema = z.object({
  cardNumber: z.string().regex(/^\d{13,19}$/, "Card number must be 13-19 digits").default(""),
  holderName: z.string().max(26, "Name too long for magnetic stripe").default(""),
  expiryMonth: z.string().regex(/^(0[1-9]|1[0-2])$/, "Invalid month").default(""),
  expiryYear: z.string().regex(/^\d{2}$/, "Invalid year").default(""),
  serviceCode: z.string().regex(/^\d{3}$/, "Service code must be 3 digits").default("101"),
  cvv: z.string().regex(/^\d{3,4}$/, "CVV must be 3-4 digits").default(""),
  pan: z.string().optional().default(""), // Primary Account Number for Track 3
});

export interface EncodedCardData {
  track1?: string;
  track2?: string;
  track3?: string;
}

export type TrackData = z.infer<typeof trackDataSchema>;
export type AudioSettings = z.infer<typeof audioSettingsSchema>;
export type GeneratedFile = z.infer<typeof generatedFileSchema>;
export type CreditCardData = z.infer<typeof creditCardSchema>;
