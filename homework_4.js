import { client, DEFAULT_MODEL } from "./lib/openai.js";
import { spinner } from "./utils/spinner.js";
import { toOpenAITool } from "./utils/func-tool.js";
import * as allTools from "./tools/index.js";
import { input } from "@inquirer/prompts";

const toolList = Object.values(allTools).filter(
  (tool) =>
    tool &&
    typeof tool === "object" &&
    typeof tool.name === "string" &&
    typeof tool.fn === "function" &&
    typeof tool.parameters !== "undefined",
);
const tools = toolList.map(toOpenAITool);
const AVAILABLE_TOOLS = Object.fromEntries(toolList.map((t) => [t.name, t.fn]));

const systemPrompt =
  "你是一個YouBike助手。使用提供的工具查詢 YouBike 站點和時間。";

const messages = [
  {
    role: "system",
    content: systemPrompt,
  },
];

try {
  while (true) {
    const userInput = await input({ message: "請輸入你的問題：" });
    if (userInput.trim() === "") continue;

    if (userInput.trim().toLowerCase() === "exit" || userInput.trim().toLowerCase() === "quit") {
      console.log("\nBye!");
      break;
    }

    messages.push({
      role: "user",
      content: userInput,
    });

    while (true) {
      const spin = spinner("思考中...").start();

      const response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        tools,
        tool_choice: "auto",
      });

      spin.stop();

      const message = response.choices[0].message;
      messages.push(message);

      if (!message.tool_calls || message.tool_calls.length === 0) {
        console.log(`\n助手: ${message.content}`);
        break;
      }

      for (const toolCall of message.tool_calls) {
        const fnName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);
        console.log(`\n[呼叫 tool] ${fnName}(${JSON.stringify(args)})`);

        const fn = AVAILABLE_TOOLS[fnName];
        const result = await fn(args);

        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }
    }
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\nbye");
  } else {
    throw err;
  }
}
