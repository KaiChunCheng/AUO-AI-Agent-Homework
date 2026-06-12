import { getConverterTool, convertUnit } from './converter.js';


const TOOL_REGISTRY = {
  convert_unit: convertUnit,
};

export const RegisteredTools = [getConverterTool];

export async function executeToolCall(toolCall) {
  const toolName = toolCall.function?.name;
  const toolHandler = TOOL_REGISTRY[toolName];

  if (!toolHandler) {
    return {
      error: true,
      message: `找不到工具：${toolName}`,
    };
  }

  let args = {};
  try {
    args = JSON.parse(toolCall.function?.arguments ?? '{}');
  } catch {
    return {
      error: true,
      message: `工具參數格式錯誤：${toolName}`,
    };
  }

  return toolHandler(args);
}
export { getWeatherTool } from "./weather.js";
export { youbikeToolByArea } from "./youbike.js";
export { currentTimeTool } from "./current_time.js";