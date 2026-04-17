import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SearchBookmarksInputSchema, type SearchBookmarksInput } from "../schemas/raindrop.js";
import { makeRaindropRequest, handleApiError } from "../services/raindrop.js";

export function registerSearchBookmarksTool(server: McpServer) {
  server.registerTool(
    "raindrop_search_bookmarks",
    {
      title: "Search Bookmarks",
      description: `Search for bookmarks in Raindrop.io.
You can specify a search query (can use special operators like #tag, word).
Set collectionId to 0 to search across all collections.

Args:
  - query: Search string (e.g., 'github', '#recipe')
  - collectionId: ID of the collection to search in. 0 means all collections.
  - limit: Max items to return (max 50)
  - offset: Number of items to skip

Returns:
  A list of bookmarks matching the search.`,
      inputSchema: SearchBookmarksInputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async (params: SearchBookmarksInput) => {
      try {
        // Raindrop pagination: page parameter instead of offset
        const page = Math.floor(params.offset / params.limit);
        
        const data = await makeRaindropRequest<{ items: any[], result: boolean }>(
          `raindrops/${params.collectionId}`,
          "GET",
          undefined,
          {
            search: params.query,
            perpage: params.limit,
            page: page
          }
        );
        
        const items = data.items || [];
        const output = {
          count: items.length,
          bookmarks: items.map(item => ({
            id: item._id,
            title: item.title,
            link: item.link,
            excerpt: item.excerpt,
            tags: item.tags || [],
            collectionId: item.collectionId,
            domain: item.domain,
            created: item.created
          }))
        };

        const lines = [`# Search Results for '${params.query}'\n`];
        if (output.bookmarks.length === 0) {
          lines.push(`No bookmarks found matching your query.`);
        } else {
          output.bookmarks.forEach(bm => {
            lines.push(`## ${bm.title || bm.link}`);
            lines.push(`- **URL**: [${bm.link}](${bm.link})`);
            if (bm.tags.length > 0) {
              lines.push(`- **Tags**: ${bm.tags.join(", ")}`);
            }
            if (bm.excerpt) {
              lines.push(`- **Excerpt**: ${bm.excerpt}`);
            }
            lines.push(`- **Added**: ${bm.created}`);
            lines.push("");
          });
        }

        return {
          content: [{ type: "text", text: lines.join("\n") }],
          structuredContent: output
        };
      } catch (error) {
        return {
          content: [{ type: "text", text: handleApiError(error) }],
          isError: true
        };
      }
    }
  );
}
