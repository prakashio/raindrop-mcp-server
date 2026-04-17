import { z } from "zod";

export const PaginationSchema = z.object({
  limit: z.number().int().min(1).max(50).default(20).describe("Maximum results to return per request"),
  offset: z.number().int().min(0).default(0).describe("Number of results to skip")
});

export const SearchBookmarksInputSchema = z.object({
  query: z.string().describe("Search string to match against bookmarks. You can use operators like #tag, word, etc."),
  collectionId: z.number().int().default(0).describe("Collection ID to search within. Defaults to 0 which means 'All bookmarks'")
}).merge(PaginationSchema);

export type SearchBookmarksInput = z.infer<typeof SearchBookmarksInputSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;

export const GetUnreadBookmarksInputSchema = z.object({
  limit: z.number().int().min(1).max(50).default(5).describe("Maximum number of unread bookmarks to return")
});
export type GetUnreadBookmarksInput = z.infer<typeof GetUnreadBookmarksInputSchema>;

export const MarkAsReadInputSchema = z.object({
  id: z.number().int().describe("The ID of the bookmark to mark as read")
});
export type MarkAsReadInput = z.infer<typeof MarkAsReadInputSchema>;

// Shared interface for Raindrop responses
export interface Collection {
  _id: number;
  title: string;
  count: number;
}

export interface Bookmark {
  _id: number;
  link: string;
  title: string;
  excerpt: string;
  tags: string[];
  collectionId: number;
  created: string;
}
