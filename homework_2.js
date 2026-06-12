import { client, DEFAULT_MODEL } from "./lib/openai.js";
// import { getWeatherTool, getWeather } from "./tools/weather.js";
import { getConverterTool, convertUnit } from "./tools/converter.js";
import { spinner } from "./utils/spinner.js";
import { input } from '@inquirer/prompts';

const AVAILABLE_TOOLS = {
  convert_unit: convertUnit,
};
// 當收到單位換算需求時，做常見單位正規化（例如攝氏c、公里km、公斤kg、華氏f、英里mile、磅lb 等），統一為小寫
const tools = [getConverterTool];

// const messages = [{ role: "user", content: "請問台北現在天氣如何？" }];
const userQuestion = await input({ message: '請輸入你的問題：' });
const messages = [{ role: "user", content: userQuestion }];
const askingSpinner = spinner("思考中...").start();

let response = await client.chat.completions.create({
  model: DEFAULT_MODEL,
  messages,
  tools,
  tool_choice: "auto",
});

askingSpinner.stop();

const message = response.choices[0].message;
messages.push(message);

if (message.tool_calls && message.tool_calls.length > 0) {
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

  const replySpinner = spinner("思考中...").start();

  response = await client.chat.completions.create({
    model: DEFAULT_MODEL,
    messages,
  });

  replySpinner.stop();

  console.log(response.choices[0].message.content);
} else {
  console.log(message.content);
}
