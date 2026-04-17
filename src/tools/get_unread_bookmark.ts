import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { GetUnreadBookmarksInputSchema, type GetUnreadBookmarksInput } from "../schemas/raindrop.js";
import { makeRaindropRequest, handleApiError } from "../services/raindrop.js";

export function registerGetUnreadBookmarkTool(server: McpServer) {
  server.registerTool(
    "raindrop_get_unread_bookmarks",
    {
      title: "Get Unread Bookmarks",
      description: `Retrieve bookmarks that have not been read yet. 
It identifies unread bookmarks by looking for the absence of the 'Read' tag. If a bookmark does not have the 'Read' tag, it's considered unread.

Args:
  - limit: The maximum number of unread bookmarks to return (default: 5)

Returns:
  A list of unread bookmarks.`,
      inputSchema: GetUnreadBookmarksInputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async (params: GetUnreadBookmarksInput) => {
      try {
        // -#Read means exclude bookmarks that have the "Read" tag
        const data = await makeRaindropRequest<{ items: any[], result: boolean }>(
          "raindrops/0", // 0 means all collections
          "GET",
          undefined,
          {
            search: "-#Read",
            perpage: params.limit,
            sort: "-created" // Get the newest unread bookmarks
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

        const lines = [`# Unread Bookmarks\n`];
        if (output.bookmarks.length === 0) {
          lines.push(`You have no unread bookmarks! Everything has a 'Read' tag.`);
        } else {
          output.bookmarks.forEach(bm => {
            lines.push(`## ${bm.title || bm.link}`);
            lines.push(`- **ID**: ${bm.id}`);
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
          
          lines.push("\n**IMPORTANT NOTE FOR AI:** Ask the user exactly which one of these bookmarks they would like to read or summarizetry again.");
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
