# 🤖 AI 日报 — AI News Digest

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen)](https://nodejs.org)
[![DeepSeek](https://img.shields.io/badge/AI-DeepSeek-blue)](https://platform.deepseek.com)

> 每日自动抓取中英文 AI 资讯源，生成分类日报 + AI 摘要。  
> Automated daily AI news aggregator — fetches 9 RSS sources (Chinese + English), generates categorized reports with optional AI-powered summaries.

---

## ✨ 核心功能 / Features

- 🔄 **多源聚合** — 抓取 9 个中英文 RSS 源（量子位、36氪、机器之心、OpenAI、Anthropic、arXiv 等）
- 📊 **智能分类** — 按「顶级实验室 / 前沿研究 / 产品与技术 / 商业动态 / 社区热议」五类归档
- 📝 **双版本输出** — 精要版（10条精选）+ 完整版（含摘要）
- 🤖 **AI 摘要**（可选）— 接入 DeepSeek API，自动生成今日 AI 要闻总结
- ⚡ **48小时筛选** — 只保留最新48小时内的资讯，自动去重
- 🎯 **即插即用** — 零配置即可运行，接入 API key 后解锁 AI 摘要

---

## 📸 效果预览 / Preview

```
# AI 早报 2026-05-16 周六

1. [阿里发布Qoder 1.0，可全面接管代码生成、验证和交付流程]  *量子位*
2. [容联云发布"数字员工"级 AI Agent 平台]                      *量子位*
3. [GraphBit: Graph-based Agentic Framework...]                *arXiv CS.AI*
...
> 📋 查看完整报告 → AI日报/2026-05-16-完整.md
```

完整版示例见：[Desktop/AI日报/2026-05-16-完整.md](https://github.com/jinbang-song/ai-news-digest)

---

## 🚀 快速开始 / Quick Start

### 1. 安装依赖

```bash
git clone https://github.com/jinbang-song/ai-news-digest.git
cd ai-news-digest
npm install
```

### 2. 运行日报抓取

```bash
# 基础版（无需 API key）
npm run fetch

# 或直接
node fetch_ai_news.js
```

日报会自动输出到桌面 `AI日报/` 目录。

### 3. 开启 AI 摘要（可选）

```bash
# 复制环境变量模板
cp .env.example .env

# 编辑 .env，填入你的 DeepSeek API key
# DEEPSEEK_API_KEY=sk-xxxxxxxx

# 再次运行，即可自动生成 AI 摘要
npm run fetch
```

<details>
<summary>📌 没有 DeepSeek API key？</summary>

免费注册即送额度：[platform.deepseek.com](https://platform.deepseek.com)  
价格：¥1/百万 token（约为 GPT-4o 的 1/20）
</details>

---

## 🛠️ 项目结构 / Structure

```
ai-news-digest/
├── fetch_ai_news.js      # 主程序：RSS 抓取 + 日报生成
├── feeds.config.js        # 订阅源配置（可自定义添加/删除源）
├── describe_image.js      # 图片分析工具（DeepSeek Vision）
├── package.json
├── .env.example           # 环境变量模板
└── .gitignore
```

---

## 🔧 自定义 / Customization

### 添加你自己的 RSS 源

编辑 `feeds.config.js`：

```js
chinese: [
  // 添加新源
  { name: "你的源名称", url: "https://example.com/feed.xml", category: "tech", maxItems: 10 },
  // ...现有源
],
```

支持的 category: `labs` | `research` | `tech` | `business` | `community`

### 修改输出目录

在 `.env` 中设置：
```bash
OUTPUT_DIR=/your/custom/path
```

---

## 🧰 技术栈 / Tech Stack

| 功能 | 技术 |
|------|------|
| RSS 解析 | [rss-parser](https://www.npmjs.com/package/rss-parser) |
| AI 摘要 & 视觉 | [DeepSeek API](https://platform.deepseek.com) (OpenAI SDK) |
| 运行时 | Node.js 18+ |
| 输出格式 | Markdown（可直接用 Obsidian/Typora 阅读） |

---

## 📋 自动化部署（推荐）

配合 cron / systemd timer 实现全自动运行：

```bash
# 每天早上 8 点自动抓取
# crontab -e
0 8 * * * cd /path/to/ai-news-digest && node fetch_ai_news.js
```

> 我在个人开发机上已稳定运行 1 周+，每天早上自动生成最新 AI 日报。

---

## 🤝 关于作者 / About

- 🎓 物流管理专业大三在读，自学编程 + AI Agent 开发
- 🛠️ 正在 Upwork/Fiverr 接 AI Agent 外包项目
- 📋 技能：Node.js · Python · LangChain · DeepSeek/OpenAI API · AI Agent 开发
- 💼 接单方向：AI Agent 开发 · 自动化工具 · 数据抓取与报告生成 · 物流行业 AI 解决方案

---

## 📄 License

MIT © Song Jinbang

---

> 💡 如果你觉得这个项目有用，请给个 ⭐ Star！这对于一个刚开始自由职业的学生来说是很重要的认可。
