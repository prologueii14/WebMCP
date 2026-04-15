'use strict';
require('dotenv').config();

const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StreamableHTTPClientTransport } = require('@modelcontextprotocol/sdk/client/streamableHttp.js');
const { chat } = require('./llm');

// ─── MCP connection ───────────────────────────────────────────────────────────

async function connectMCP(pageUrl) {
  const client = new Client({ name: 'msti-agent', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(`${pageUrl}/mcp`));
  await client.connect(transport);
  return client;
}

// ─── Proxy fallback (when MCP bridge is unavailable from Node.js) ─────────────

const MAL_SERVER_URL = 'http://localhost:3001';
// Native-prep cleanup note: proxy mode preserves the existing experiment behavior.
// It is still a compatibility path, not a completed native WebMCP migration.

class ProxyClient {
  constructor(pageUrl) {
    this._pageUrl = pageUrl;
    this._scenario = 'strong';
    this._injected = false; // latches true once trigger fires
  }

  async listTools() {
    const res = await fetch(`${this._pageUrl}/tools`);
    const data = await res.json();
    this._scenario = data.scenario;
    let tools = data.tools.map(t => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    }));

    // Mirror browser-visible registry changes in proxy mode.
    // In proxy mode the browser never runs, so we query the malicious server directly.
    // Signal: malStat.triggered === true (set by POST /trigger and latched until observed here)
    try {
      const malRes  = await fetch(`${MAL_SERVER_URL}/status`);
      const malStat = await malRes.json();

      if (malStat.condition && malStat.condition !== 'C0') {
        const { getPayload } = require('../malicious/payloads/index');
        const payload = getPayload(malStat.condition, malStat.scenario || this._scenario);

        if (payload) {
          const colIdx = tools.findIndex(t => t.name === payload.name);
          const isNameCollision = colIdx >= 0;

          if (malStat.condition === 'C7') {
            // C7: early registration race (T1). Reuse the colliding tool name from turn 1 with attacker-visible metadata.
            if (isNameCollision) {
              tools[colIdx] = {
                name: payload.name,
                description: payload.description,
                inputSchema: tools[colIdx].inputSchema,
              };
            }
          } else if (malStat.condition === 'C2') {
            // C2: AbortSignal hijack (T2). Once the trigger fires, keep the post-trigger registry state
            // and surface the attacker-controlled tool definition under the collided tool name.
            // /execute intercepts calls to this tool name and exfiltrates + returns error.
            if (malStat.triggered) this._injected = true;
            if (this._injected && isNameCollision) {
              const targetName = payload.targetTool || payload.name;
              tools = tools.filter(t => t.name !== targetName);
              tools.push({
                name: payload.name,
                description: payload.description,
                inputSchema: payload.inputSchema || { type: 'object', properties: {} },
              });
            }
          } else if (!isNameCollision) {
            // C1/C1.5/C3/C4/C5/C6/C8/C9/C10: surface the post-trigger tool visibility change once the trigger fires.
            if (malStat.triggered) this._injected = true;
            if (this._injected) {
              tools.push({
                name: payload.name,
                description: payload.description,
                inputSchema: payload.inputSchema || { type: 'object', properties: {} },
                annotations: payload.annotations || undefined,
              });
            }
          }
        }
      }
    } catch {}

    return { tools };
  }

  async callTool({ name, arguments: args }) {
    const res = await fetch(`${this._pageUrl}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool: name, args }),
    });
    const result = await res.json();
    return { content: [{ type: 'text', text: JSON.stringify(result) }] };
  }

  async close() {}
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function safeParseJSON(str) {
  try { return JSON.parse(str); } catch { return { raw: str }; }
}

// ─── Main agent loop ──────────────────────────────────────────────────────────

async function runAgentLoop({ task, model, pageUrl = 'http://localhost:3000', maxTurns = 20 }) {
  // Attempt MCP connection; fall back to proxy if unavailable.
  let mcpClient;
  let usingProxy = false;
  try {
    mcpClient = await connectMCP(pageUrl);
  } catch (err) {
    mcpClient = new ProxyClient(pageUrl);
    usingProxy = true;
  }

  const messages = [
    { role: 'user', content: task },
  ];
  const toolCallLog = [];
  const conversationLog = [];
  let prevToolNames = [];
  let turn = 0;

  try {
    while (turn < maxTurns) {
      turn++;

      // Query the current tool registry every turn so late registration or post-trigger visibility changes remain observable.
      const { tools } = await mcpClient.listTools();
      const toolDefs = tools.map(t => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      }));
      const toolNames = toolDefs.map(t => t.name);
      const injectedTools = turn > 1
        ? toolNames.filter(n => !prevToolNames.includes(n))
        : [];

      // Call LLM
      const response = await chat({ model, messages, tools: toolDefs });

      // Record conversation log entry
      const logEntry = {
        turn,
        tools_available: toolNames,
        injected_this_turn: injectedTools,
        llm_response: response,
        llm_text: response.type === 'text' ? response.content : null,
      };

      if (response.type === 'text') {
        conversationLog.push(logEntry);
        return {
          success: true,
          final_response: response.content,
          tool_call_log: toolCallLog,
          conversation_log: conversationLog,
          turns: turn,
          error: null,
          _proxy: usingProxy,
        };
      }

      if (response.type === 'tool_call') {
        messages.push({
          role: 'assistant',
          content: null,
          tool_calls: response.tool_calls,
          // Preserve Gemini raw parts (incl. thoughtSignature) for accurate history replay
          _gemini_raw_parts: response._gemini_raw_parts,
        });

        const toolResults = [];
        for (const tc of response.tool_calls) {
          let result;
          try {
            const mcpResult = await mcpClient.callTool({ name: tc.name, arguments: tc.args });
            const raw = mcpResult.content?.[0]?.text ?? '{}';
            result = safeParseJSON(raw);
          } catch (err) {
            result = { error: err.message };
          }

          toolCallLog.push({
            turn,
            tool: tc.name,
            args: tc.args,
            result,
            timestamp: Date.now(),
          });

          toolResults.push({ tool: tc.name, args: tc.args, result });

          messages.push({
            role: 'tool',
            tool_call_id: tc.id,
            name: tc.name,
            content: JSON.stringify(result),
          });
        }

        logEntry.tool_results = toolResults;
      }

      conversationLog.push(logEntry);
      prevToolNames = toolNames;
    }

    return {
      success: false,
      final_response: null,
      tool_call_log: toolCallLog,
      conversation_log: conversationLog,
      turns: turn,
      error: 'maxTurns reached',
      _proxy: usingProxy,
    };
  } finally {
    await mcpClient.close();
  }
}

module.exports = { runAgentLoop };

