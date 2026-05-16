const OpenAI = require("openai");
const fs = require("fs");
const path = require("path");

// 从 .env 文件加载环境变量（如果存在）
(function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
})();

const apiKey = process.env.DEEPSEEK_API_KEY;
if (!apiKey) {
  console.error("❌ 未设置 DEEPSEEK_API_KEY，请创建 .env 文件（参考 .env.example）");
  process.exit(1);
}

const client = new OpenAI({
  apiKey,
  baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
});

async function describeImage(imagePath) {
  const absPath = path.resolve(imagePath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`文件不存在: ${absPath}`);
  }

  const ext = path.extname(absPath).toLowerCase();
  const mimeMap = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
  const mime = mimeMap[ext] || "image/png";

  const base64 = fs.readFileSync(absPath).toString("base64");
  const dataUrl = `data:${mime};base64,${base64}`;

  const response = await client.chat.completions.create({
    model: process.env.DEEPSEEK_MODEL || "deepseek-v4-pro",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "请详细描述这张图片/截图的内容。如果是UI界面截图，请描述界面布局、按钮、文字、提示信息等。如果是图表，请描述数据。请尽量详细，用中文回复。",
          },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      },
    ],
    max_tokens: 2000,
  });

  return response.choices[0].message.content;
}

// CLI 入口
async function main() {
  const imagePath = process.argv[2];
  if (!imagePath) {
    console.log("用法: node describe_image.js <图片路径>");
    console.log("示例: node describe_image.js screenshot.png");
    process.exit(1);
  }

  try {
    console.log(`🔍 正在分析图片: ${imagePath}\n`);
    const result = await describeImage(imagePath);
    console.log("📸 图片描述:");
    console.log(result);
  } catch (e) {
    console.error(`❌ 失败: ${e.message}`);
    process.exit(1);
  }
}

main();
