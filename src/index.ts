#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerAllTools } from "./tools/index.js";

// Create MCP server instance
const server = new McpServer({
  name: "raindrop-mcp-server",
  version: "1.0.0"
});

// Register tools
registerAllTools(server);

// Main function
async function runStdio() {
  if (!process.env.RAINDROP_TOKEN) {
    console.error("ERROR: RAINDROP_TOKEN environment variable is required");
    process.exit(1);
  }

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Raindrop MCP server running via stdio");
}

runStdio().catch(error => {
  console.error("Server error:", error);
  process.exit(1);
});
