import { z } from "zod";

export const OnboardingDataSchema = z.object({
  height: z.string().min(1, "Height is required"),
  weight: z.union([z.number(), z.null()]).optional(),
  waist: z.string().min(1, "Waist size is required"),
  hip: z.string().min(1, "Hip size is required"),
  waistFit: z.enum(["Snug", "Slightly Relaxed", "Relaxed"]),
  waistbandPosition: z.enum(["High Rise", "Mid Rise", "Low Rise"]),
  thighFit: z.enum(["Fitted", "Relaxed", "Loose"]),
  previousBrands: z.array(z.string()).min(1, "Select at least one brand"),
  brandSizes: z.record(z.string(), z.string()),
  fitFrustration: z.enum(["Waist Gap", "Hip Tightness", "Wrong Length", "Rise Issues", "Thigh Too Tight", "Other"]),
  otherFrustrationText: z.string().optional(),
});

export type OnboardingData = z.infer<typeof OnboardingDataSchema>;

export type OnboardingFlowType = "manual" | "voice" | null;

export interface OnboardingState {
  flow: OnboardingFlowType;
  currentStep: number;
  data: Partial<OnboardingData>;
  voiceTranscript: Array<{ sender: "jackie" | "user"; text: string }>;
}
