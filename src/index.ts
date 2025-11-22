/// <reference path="../worker-configuration.d.ts" />
import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { Neo4jClient } from "./db/neo4j-client.js";
import { registerKgSynthesisTools } from "./tools/kg-synthesis.js";

export class Neo4jMCPSynthesis extends McpAgent {
  server = new McpServer({
    name: "neo4j-mcp-synthesis",
    version: "0.1.0",
    description: "MCP server for knowledge graph synthesis from transcripts"
  });

  private client!: Neo4jClient;
  private workerEnv!: Env;

  constructor(state: DurableObjectState, env: Env) {
    super(state, env);
    this.workerEnv = env;
  }

  async init() {
    try {
      const config = this.loadConfig();
      this.client = new Neo4jClient(config);
      await this.client.verifyConnection();

      registerKgSynthesisTools(this.server, this.client, this.workerEnv);

      console.log("Neo4j MCP Synthesis initialized successfully");
    } catch (error: any) {
      console.error("Failed to initialize Neo4j MCP Synthesis:", error);
      throw error;
    }
  }

  private loadConfig() {
    const required = ["NEO4J_URI", "NEO4J_USERNAME", "NEO4J_PASSWORD"];
    const missing = required.filter((key) => !this.workerEnv[key as keyof Env]);

    if (missing.length > 0) {
      const missingStr = missing.join(", ");
      throw new Error(
        "Missing required environment variables: " + missingStr
      );
    }

    return {
      uri: this.workerEnv.NEO4J_URI,
      username: this.workerEnv.NEO4J_USERNAME,
      password: this.workerEnv.NEO4J_PASSWORD,
      database: this.workerEnv.NEO4J_DATABASE || "neo4j",
      readOnly: false,
      schemaSampleSize: 100
    };
  }
}

export default {
  fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);

    if (url.pathname === "/sse" || url.pathname === "/sse/message") {
      return Neo4jMCPSynthesis.serveSSE("/sse").fetch(request, env, ctx);
    }

    if (url.pathname === "/mcp") {
      return Neo4jMCPSynthesis.serve("/mcp").fetch(request, env, ctx);
    }

    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "neo4j-mcp-synthesis",
          version: "0.1.0",
          timestamp: new Date().toISOString()
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    return new Response(
      "Neo4j MCP Synthesis for Cloudflare Workers\n\n" +
      "Available endpoints:\n" +
      "  /sse     - Server-Sent Events (MCP protocol)\n" +
      "  /mcp     - HTTP POST (MCP protocol)\n" +
      "  /health  - Health check status",
      { status: 200, headers: { "Content-Type": "text/plain" } }
    );
  }
};
