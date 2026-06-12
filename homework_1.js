import { OPENAI_API_KEY } from './config.js';
import { input } from '@inquirer/prompts';
import OpenAI from 'openai';
import { initMessage, addMessage, getMessages } from './db/messages.js';
import { RegisteredTools, executeToolCall } from './tools/index.js';

await initMessage(
  '你是一個日文學習夥伴，會同時用日文與中文回覆使用者，回答中如果有使用日文漢字，會在後方括號中附上平假名或片假名'
);
const client = new OpenAI({ apiKey: OPENAI_API_KEY });

try {
  while (true) {
    const userQuestion = await input({ message: '請輸入你的問題：' });
    if (userQuestion.trim() == '') continue;
    if (userQuestion.trim().toLocaleLowerCase() === 'exit') {
      console.log('\nBye');
      break;
    }

    await addMessage(userQuestion);

    let response = await client.chat.completions.create({
      model: 'gpt-5-mini',
      messages: getMessages(),
      tools: RegisteredTools,
      tool_choice: 'auto',
    });

    let assistantMessage = response.choices[0].message;

    if (assistantMessage.tool_calls?.length) {
      const toolMessages = [
        ...getMessages(),
        {
          role: 'assistant',
          content: assistantMessage.content ?? '',
          tool_calls: assistantMessage.tool_calls,
        },
      ];

      for (const toolCall of assistantMessage.tool_calls) {
        const toolResult = await executeToolCall(toolCall);
        toolMessages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(toolResult),
        });
      }

      response = await client.chat.completions.create({
        model: 'gpt-5-mini',
        messages: toolMessages,
        tools: RegisteredTools,
        tool_choice: 'auto',
      });

      assistantMessage = response.choices[0].message;
    }

    const content = assistantMessage.content ?? '目前沒有可顯示的回覆內容。';
    await addMessage(content, 'assistant');

    console.log(content);
  }
} catch (err) {
  if (err.name === 'ExitPromptError') {
    console.log('\nbye');
  } else {
    throw err;
  }
}

// console.log(OPENAI_API_KEY);
