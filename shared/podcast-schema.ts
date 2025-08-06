import { z } from "zod";

export const podcastRequestSchema = z.object({
  selectedText: z.string().min(1, "Selected text is required"),
  podcastMode: z.enum(["normal-single", "normal-dual", "custom-single", "custom-dual"]),
  customInstructions: z.string().optional(),
  model: z.enum(["deepseek", "openai", "anthropic", "perplexity"]),
  generateAudio: z.boolean(),
  primaryVoice: z.string().optional(),
  secondaryVoice: z.string().optional(),
});

export type PodcastRequest = z.infer<typeof podcastRequestSchema>;

export const podcastResponseSchema = z.object({
  script: z.string(),
  audioUrl: z.string().optional(),
});

export type PodcastResponse = z.infer<typeof podcastResponseSchema>;