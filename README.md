# Raindrop.io MCP Server 💧

A completely modular, TypeScript-based **Model Context Protocol (MCP)** server for interacting directly with your [Raindrop.io](https://raindrop.io/) bookmarks. 

This enables AI assistants (like Claude, Cursor, and Windsurf) to securely search your bookmarks, pull references, find unread articles, and even mark them as read all within the chat interface.

Built following the official `@modelcontextprotocol/sdk` and `mcp-builder` best practices.

## Features ✨

* **Search Bookmarks:** Deep search across your Raindrop library using keywords or tags (e.g. `python`, `#coding`).
* **Unread Elicitation:** Specialized workflow to pull your unread bookmarks, present you with the titles, and ask you which one it should summarize.
* **Mark as Read:** Dynamically interact with your bookmark's metadata by having the AI tag summarized articles as `Read`, naturally curating your "to-read" backlog.
* **Collections Discovery:** Fetch active collections to let the AI narrow down searches.

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Raindrop.io Test Token:** 
   - Go to the [Raindrop Developer Settings](https://app.raindrop.io/settings/integrations).
   - Create a "New App", agree to the terms, and give it a name like "AI MCP Server".
   - Under the "Test Token" section of your new App, click **Create Test Token**. Copy this string.

## Installation & Setup

Clone the repository and install the dependencies:

```bash
# Clone the repository
git clone <your-repo-url>
cd raindrop-mcp-server

# Install dependencies
npm install

# Build the TypeScript project
npm run build
```

## Adding to Claude Desktop

To connect this server to Claude Desktop (or other MCP-capable clients), add it to your configuration file.

For **Claude Desktop** on macOS, open the config at: `~/Library/Application Support/Claude/claude_desktop_config.json`

Add the following JSON block, ensuring you provide your exact local absolute path to the `dist/index.js` file, alongside your Raindrop testing token:

```json
{
  "mcpServers": {
    "raindrop": {
      "command": "node",
      "args": [
        "/YOUR/ABSOLUTE/PATH/TO/raindrop-mcp-server/dist/index.js"
      ],
      "env": {
        "RAINDROP_TOKEN": "your-test-token-here"
      }
    }
  }
}
```

Restart Claude completely so it loads the configuration.

## System Prompts & Usage

Once connected, you can converse naturally with your AI to utilize your Raindrop database!

Try prompts like:
- *"Fetch my unread bookmarks."*
- *"I need some inspiration for dinner. Search my bookmarks for `#recipes`."*
- *"Are there any articles about Node.js in my 'Programming' collection?"*

Because the tools are natively described via MCP schemas, the AI will autonomously decide when to use standard searches versus unread queries, and it will confirm with you before executing the `Mark as Read` tool.

## Contributing
Since this uses standard modular Typescript, you can add new tools by creating a new file in `src/tools`, registering an MCP definition, and importing it into `src/tools/index.ts`. Be sure to run `npm run build` after adding new tools!
