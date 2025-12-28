#!/usr/bin/env bun
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const PREVIEW_FILE = "/tmp/mockup.ans";
const SCREENSHOT_FILE = "/tmp/tui-screenshot.png";

const server = new McpServer({
  name: "mcp-tui-preview",
  version: "1.0.0",
});

// Tool: Push mockup to preview terminal
server.tool(
  "push_mockup",
  "Push ANSI art mockup to the preview terminal. The content will be displayed with colors in the terminal running the watch loop.",
  {
    content: z.string().describe("The ANSI escape-coded content to display"),
  },
  async ({ content }) => {
    try {
      // Convert [38;5; style codes to proper \033[ escape sequences
      const escaped = content.replace(/\[(\d+(?:;\d+)*m)/g, '\x1b[$1');
      await Bun.write(PREVIEW_FILE, escaped);
      return {
        content: [
          {
            type: "text",
            text: `Mockup pushed to ${PREVIEW_FILE}. Preview terminal should update automatically.`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error pushing mockup: ${error}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: Capture screenshot of the screen
server.tool(
  "capture_screenshot",
  "Capture a screenshot of the screen and return it as an image for review. Use this to see how your mockup actually renders.",
  {
    region: z
      .enum(["fullscreen", "window"])
      .optional()
      .describe("Capture region: fullscreen or active window (default: fullscreen)"),
  },
  async ({ region = "fullscreen" }) => {
    try {
      // Use screencapture on macOS
      const cmd =
        region === "fullscreen"
          ? ["screencapture", "-x", SCREENSHOT_FILE]
          : ["screencapture", "-x", "-w", SCREENSHOT_FILE];

      const proc = Bun.spawn(cmd);
      await proc.exited;

      // Read the image and return as base64
      const imageFile = Bun.file(SCREENSHOT_FILE);
      const imageData = await imageFile.arrayBuffer();
      const base64 = Buffer.from(imageData).toString("base64");

      return {
        content: [
          {
            type: "image",
            data: base64,
            mimeType: "image/png",
          },
          {
            type: "text",
            text: "Screenshot captured. Review the image above to check mockup alignment and colors.",
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error capturing screenshot: ${error}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: Get current mockup content
server.tool(
  "get_mockup",
  "Read the current mockup content from the preview file.",
  {},
  async () => {
    try {
      const file = Bun.file(PREVIEW_FILE);
      const content = await file.text();
      return {
        content: [
          {
            type: "text",
            text: content,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `No mockup file found or error reading: ${error}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("TUI Preview MCP server running");
}

main().catch(console.error);
