import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { makeRaindropRequest, handleApiError } from "../services/raindrop.js";

export function registerGetCollectionsTool(server: McpServer) {
  server.registerTool(
    "raindrop_get_collections",
    {
      title: "Get Collections",
      description: `Fetch all user collections (folders) from Raindrop.io.
This tool lists all available collections, giving you the collection IDs that you can use to filter searches.

Returns:
  A list of collections with their ID, title, and count of bookmarks.`,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true
      }
    },
    async () => {
      try {
        const data = await makeRaindropRequest<{ items: any[] }>("collections");
        
        const items = data.items || [];
        const output = {
          count: items.length,
          collections: items.map(item => ({
            id: item._id,
            title: item.title,
            count: item.count || 0
          }))
        };

        const lines = ["# Raindrop Collections\n"];
        if (output.collections.length === 0) {
          lines.push("No collections found.");
        } else {
          output.collections.forEach(col => {
            lines.push(`- **${col.title}** (ID: ${col.id}) - ${col.count} bookmarks`);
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
