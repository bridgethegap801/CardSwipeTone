import { z } from "zod";

export const creditCardSchema = z.object({
  cardNumber: z.string().regex(/^\d{13,19}$/, "Card number must be 13-19 digits").default(""),
  holderName: z.string().max(26, "Name too long for magnetic stripe").default(""),
  expiryMonth: z.string().regex(/^(0[1-9]|1[0-2])$/, "Invalid month").default(""),
  expiryYear: z.string().regex(/^\d{2}$/, "Invalid year").default(""),
  serviceCode: z.string().regex(/^\d{3}$/, "Service code must be 3 digits").default("101"),
  cvv: z.string().regex(/^\d{3,4}$/, "CVV must be 3-4 digits").default(""),
  pan: z.string().optional().default(""), // Primary Account Number for Track 3
});

export type CreditCardData = z.infer<typeof creditCardSchema>;

export interface EncodedCardData {
  track1?: string;
  track2?: string;
  track3?: string;
}