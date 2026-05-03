import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";

import { SYSTEM_PROMPT } from "@/lib/system-prompt";
import {
  approveReplacement,
  lookupOrder,
  startExchange,
  startReturn,
  type ToolResult,
} from "@/lib/tools";

export const runtime = "edge";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "training-placeholder",
});

const tools: Anthropic.Tool[] = [
  {
    name: "lookupOrder",
    description:
      "Verify a customer's identity and retrieve one Northwind Apparel order before helping with tracking, returns, exchanges, or damaged items.",
    input_schema: {
      type: "object",
      properties: {
        orderNumber: { type: "string" },
        email: { type: "string" },
      },
      required: ["orderNumber", "email"],
    },
  },
  {
    name: "startReturn",
    description:
      "Start a return after the customer has confirmed the item and reason in plain language.",
    input_schema: {
      type: "object",
      properties: {
        orderNumber: { type: "string" },
        sku: { type: "string" },
        reason: { type: "string" },
      },
      required: ["orderNumber", "sku", "reason"],
    },
  },
  {
    name: "startExchange",
    description:
      "Start a size exchange after the customer has confirmed the item and new size in plain language.",
    input_schema: {
      type: "object",
      properties: {
        orderNumber: { type: "string" },
        sku: { type: "string" },
        newSize: { type: "string" },
      },
      required: ["orderNumber", "sku", "newSize"],
    },
  },
  {
    name: "approveReplacement",
    description:
      "Approve a replacement for a damaged or wrong item after the customer explains the problem.",
    input_schema: {
      type: "object",
      properties: {
        orderNumber: { type: "string" },
        sku: { type: "string" },
        reason: { type: "string" },
      },
      required: ["orderNumber", "sku", "reason"],
    },
  },
];

type ChatMessage = Anthropic.MessageParam;

type RequestBody = {
  messages?: ChatMessage[];
};

type ToolName = "lookupOrder" | "startReturn" | "startExchange" | "approveReplacement";

type ToolEvent = {
  id: string;
  name: ToolName;
  input: Record<string, unknown>;
  result: ToolResult;
};

function runTool(name: ToolName, input: Record<string, unknown>) {
  switch (name) {
    case "lookupOrder":
      return lookupOrder(String(input.orderNumber || ""), String(input.email || ""));
    case "startReturn":
      return startReturn(
        String(input.orderNumber || ""),
        String(input.sku || ""),
        String(input.reason || ""),
      );
    case "startExchange":
      return startExchange(
        String(input.orderNumber || ""),
        String(input.sku || ""),
        String(input.newSize || ""),
      );
    case "approveReplacement":
      return approveReplacement(
        String(input.orderNumber || ""),
        String(input.sku || ""),
        String(input.reason || ""),
      );
  }
}

function collectText(content: Anthropic.ContentBlock[]) {
  return content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n");
}

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      {
        error:
          "Set ANTHROPIC_API_KEY to run the Claude chat endpoint. The UI and mock tools are ready for the training app.",
      },
      { status: 503 },
    );
  }

  const body = (await request.json()) as RequestBody;
  const messages = body.messages ?? [];
  const toolEvents: ToolEvent[] = [];
  let workingMessages: ChatMessage[] = [...messages];
  let assistantText = "";

  for (let step = 0; step < 6; step += 1) {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 900,
      system: SYSTEM_PROMPT,
      messages: workingMessages,
      tools,
    });

    assistantText = collectText(response.content);
    const toolUses = response.content.filter(
      (block): block is Anthropic.ToolUseBlock => block.type === "tool_use",
    );

    if (toolUses.length === 0) {
      return NextResponse.json({ content: assistantText, toolEvents });
    }

    workingMessages = [
      ...workingMessages,
      { role: "assistant", content: response.content },
      {
        role: "user",
        content: toolUses.map((toolUse) => {
          const name = toolUse.name as ToolName;
          const input = toolUse.input as Record<string, unknown>;
          const result = runTool(name, input);

          toolEvents.push({
            id: toolUse.id,
            name,
            input,
            result,
          });

          return {
            type: "tool_result" as const,
            tool_use_id: toolUse.id,
            content: JSON.stringify(result),
            is_error: result.ok === false,
          };
        }),
      },
    ];
  }

  return NextResponse.json({
    content:
      assistantText ||
      "I handled the available tool steps, but I need you to try that again or email support@northwind.example.",
    toolEvents,
  });
}
