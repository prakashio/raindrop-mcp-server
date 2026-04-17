import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerGetCollectionsTool } from "./get_collections.js";
import { registerSearchBookmarksTool } from "./search_bookmarks.js";
import { registerGetUnreadBookmarkTool } from "./get_unread_bookmark.js";

export function registerAllTools(server: McpServer) {
  registerGetCollectionsTool(server);
  registerSearchBookmarksTool(server);
  registerGetUnreadBookmarkTool(server);
}
