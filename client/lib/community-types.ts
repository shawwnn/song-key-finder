import { z } from "zod";

export const communityMode = z.enum(["Major", "Minor"]);
export const communityAvatar = z.object({
  name: z.string().nullable(),
  photo: z.string().nullable(),
  initial: z.string().nullable(),
});
export const communitySuggestion = z.object({
  id: z.string(), key: z.string(), mode: communityMode, mine: z.boolean(), count: z.number(),
});
export const communitySummary = z.object({
  postId: z.string(), recordingId: z.string().nullable(), key: z.string(), mode: communityMode,
  count: z.number(), avatars: z.array(communityAvatar), suggestions: z.array(communitySuggestion),
  keyChanges: z.boolean(), adminOverride: z.boolean(), mySuggestion: z.string().nullable(),
  needsReview: z.boolean().optional(),
});
export const communityContext = z.object({ reviewer: z.boolean(), admin: z.boolean() });
export type CommunitySummary = z.infer<typeof communitySummary>;
export type CommunityContext = z.infer<typeof communityContext>;
export type CommunityAvatar = z.infer<typeof communityAvatar>;
export const COMMUNITY_NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
