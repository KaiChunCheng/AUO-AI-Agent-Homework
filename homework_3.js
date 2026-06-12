import { input } from "@inquirer/prompts";
import { searchDevTools } from "./lib/qdrant.js";
import { spinner } from "./utils/spinner.js";

try {
  while (true) {
    const query = (
      await input({ message: "請輸入要搜尋的開發工具：" })
    ).trim();

    if (query === "") continue;
    if (query.toLowerCase() === "exit") {
      console.log("Bye!");
      break;
    }

    const spin = spinner("搜尋中...").start();
    const results = await searchDevTools(query, 5);
    spin.stop();

    for (const [i, r] of results.entries()) {
      console.log(`\n${i + 1}. ${r.tool_name} (${r.category})`);
      console.log(`   分數：${r.score.toFixed(3)}`);
      console.log(`   主要用途：${r.primary_use}`);
      console.log(`   優勢：${r.advantages}`);
      console.log(`   描述：${r.description}`);
    }
    console.log();
  }
} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\nBye!");
  } else {
    throw err;
  }
}
