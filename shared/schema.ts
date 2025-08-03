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

export type TrackData = z.infer<typeof trackDataSchema>;
export type AudioSettings = z.infer<typeof audioSettingsSchema>;
export type GeneratedFile = z.infer<typeof generatedFileSchema>;
