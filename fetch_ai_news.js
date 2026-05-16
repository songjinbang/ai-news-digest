const Parser = require("rss-parser");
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

const FEEDS = require("./feeds.config.js");

const parser = new Parser({
  timeout: 15000,
  headers: { "User-Agent": "AI-News-Digest/1.0" },
});

// ====== 工具函数 ======
function timeAgo(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return `${Math.floor(diff / 60000)}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  return `${Math.floor(hours / 24)}天前`;
}

function isRecent(item, hours = 48) {
  if (!item.isoDate && !item.pubDate) return true;
  const d = new Date(item.isoDate || item.pubDate);
  return (Date.now() - d.getTime()) < hours * 3600000;
}

function cleanSnippet(item) {
  let text = item.contentSnippet || item.content || "";
  text = text.replace(/\n/g, " ").trim();
  text = text.replace(/^arXiv:\d{4}\.\d{4,5}v\d+\s+Announce Type:\s*\w+\s+Abstract:\s*/i, "");
  text = text.replace(/^Authors:.*?Abstract:\s*/i, "");
  return text.slice(0, 200);
}

function deduplicate(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.title.slice(0, 60).toLowerCase().replace(/[^a-z0-9一-鿿]/g, "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ====== 可选的 AI 摘要 ======
async function generateAISummary(items) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return null;

  // 只对前15条生成摘要
  const top = items.slice(0, 15).map((i) => `- [${i.title}](${i.link}) _${i.source}_`).join("\n");

  try {
    const OpenAI = require("openai");
    const client = new OpenAI({
      apiKey,
      baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
    });

    const response = await client.chat.completions.create({
      model: process.env.DEEPSEEK_MODEL || "deepseek-v4-pro",
      messages: [
        {
          role: "system",
          content: "你是一个 AI 行业分析师。请用 3-5 句话总结今天的 AI 领域最重要动态，突出关键趋势。用中文回复。",
        },
        {
          role: "user",
          content: `今天的 AI 资讯：\n${top}\n\n请给出今日 AI 要闻总结：`,
        },
      ],
      max_tokens: 500,
    });

    return response.choices[0].message.content.trim();
  } catch (e) {
    console.log(`  ⚠️ AI 摘要生成失败: ${e.message.slice(0, 60)}`);
    return null;
  }
}

// ====== 抓取 ======
async function fetchAll() {
  console.log("🚀 抓取 AI 资讯中...\n");

  const allItems = [];

  for (const [lang, sources] of Object.entries(FEEDS)) {
    const label = lang === "chinese" ? "中文源" : "英文源";
    console.log(`  📡 ${label}`);
    for (const source of sources) {
      try {
        const feed = await parser.parseURL(source.url);
        const recentItems = feed.items
          .filter((item) => isRecent(item, 48))
          .slice(0, source.maxItems || 999)
          .map((item) => ({
            title: item.title.trim(),
            link: item.link,
            source: source.name,
            category: source.category,
            date: item.isoDate || item.pubDate || "",
            snippet: cleanSnippet(item),
          }));
        allItems.push(...recentItems);
        console.log(`    ✅ ${source.name}: ${recentItems.length} 条`);
      } catch (e) {
        console.log(`    ❌ ${source.name}: ${e.message.slice(0, 80)}`);
      }
    }
  }

  const unique = deduplicate(allItems);
  unique.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  console.log(`\n📊 共获取 ${unique.length} 条资讯（已去重）`);
  return unique;
}

// ====== 生成完整版日报 ======
function generateMarkdown(items) {
  const today = new Date().toISOString().slice(0, 10);
  const weekDay = ["日", "一", "二", "三", "四", "五", "六"][new Date().getDay()];
  const dateStr = `${today} 星期${weekDay}`;

  const byCategory = {
    labs: { label: "🏢 顶级实验室", items: [] },
    research: { label: "🔬 前沿研究", items: [] },
    tech: { label: "🛠️ 产品与技术", items: [] },
    business: { label: "💰 商业动态", items: [] },
    community: { label: "💬 社区热议", items: [] },
  };

  for (const item of items) {
    const cat = byCategory[item.category];
    if (cat) cat.items.push(item);
  }

  let md = `# 🤖 AI 日报 — ${dateStr}\n\n`;
  md += `> ${new Date().toLocaleString("zh-CN")} 自动生成 · 共 ${items.length} 条\n\n---\n\n`;

  for (const group of Object.values(byCategory)) {
    if (group.items.length === 0) continue;
    md += `## ${group.label}\n\n`;
    for (const item of group.items.slice(0, 10)) {
      md += `- **[${item.title}](${item.link})**\n`;
      md += `  📌 ${item.source}`;
      if (item.date) md += ` · ${timeAgo(item.date)}`;
      if (item.snippet) md += `\n  > ${item.snippet.slice(0, 120)}`;
      md += "\n\n";
    }
  }

  md += "---\n\n";
  md += "> 每日自动抓取中英文 AI 资讯 · 修改 `feeds.config.js` 可自定义订阅源\n";

  return md;
}

// ====== 生成精要版（10条精选） ======
function generateBrief(items) {
  const today = new Date().toISOString().slice(0, 10);
  const weekDay = ["日", "一", "二", "三", "四", "五", "六"][new Date().getDay()];

  // 中文源优先 + 实验室动态加权
  const priority = { labs: 5, tech: 4, business: 3, research: 2, community: 1 };
  const scored = items.map((item) => ({
    ...item,
    score: (priority[item.category] || 0) + (/[一-鿿]/.test(item.source) ? 3 : 0),
  }));
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 10);

  let md = `# AI 早报 ${today} 周${weekDay}\n\n`;

  for (let i = 0; i < top.length; i++) {
    const item = top[i];
    const t = item.title.length > 50 ? item.title.slice(0, 47) + "..." : item.title;
    md += `${i + 1}. [${t}](${item.link})  *${item.source}*\n`;
  }

  md += `\n> 📋 [查看完整报告](AI日报/${today}.md)\n`;
  return md;
}

// ====== 执行 ======
async function main() {
  const items = await fetchAll();

  if (items.length === 0) {
    console.log("\n⚠️ 没有抓取到最近48小时的资讯");
    return;
  }

  // 确定输出目录
  const outputDir = process.env.OUTPUT_DIR || (() => {
    const isWSL = process.platform === "linux" && fs.existsSync("/mnt/c");
    const base = isWSL
      ? "/mnt/c/Users/宋晋榜/Desktop"
      : path.join(require("os").homedir(), "Desktop");
    return path.join(base, "AI日报");
  })();

  if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

  const today = new Date().toISOString().slice(0, 10);

  // 精要版
  const brief = generateBrief(items);
  const briefPath = path.join(outputDir, `${today}.md`);
  fs.writeFileSync(briefPath, brief, "utf-8");
  console.log(`✅ 精要版: ${briefPath}`);

  // 完整版
  const full = generateMarkdown(items);
  const fullPath = path.join(outputDir, `${today}-完整.md`);
  fs.writeFileSync(fullPath, full, "utf-8");
  console.log(`✅ 完整版: ${fullPath}`);

  // 可选：AI 摘要
  if (process.env.DEEPSEEK_API_KEY) {
    console.log("\n🤖 生成 AI 摘要...");
    const summary = await generateAISummary(items);
    if (summary) {
      const summaryPath = path.join(outputDir, `${today}-AI摘要.md`);
      fs.writeFileSync(summaryPath, `# 🤖 AI 今日摘要\n\n${summary}\n`, "utf-8");
      console.log(`✅ AI 摘要: ${summaryPath}`);
    }
  }

  console.log(
    `📄 精要 ${(fs.statSync(briefPath).size / 1024).toFixed(1)}KB · 完整 ${(fs.statSync(fullPath).size / 1024).toFixed(1)}KB`,
  );
}

main().catch((e) => {
  console.error("❌ 执行失败:", e.message);
  process.exit(1);
});
