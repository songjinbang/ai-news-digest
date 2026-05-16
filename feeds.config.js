// RSS 订阅源配置
// 修改此文件可自定义抓取来源
// 字段说明:
//   name:     显示名称
//   url:      RSS/Atom feed 地址
//   category: 分类 (labs/research/tech/business/community)
//   maxItems: 每次最多抓取条数

const FEEDS = {
  chinese: [
    { name: "量子位", url: "https://www.qbitai.com/feed", category: "tech", maxItems: 10 },
    { name: "极客公园", url: "https://www.geekpark.net/rss", category: "tech", maxItems: 10 },
    { name: "少数派", url: "https://sspai.com/feed", category: "tech", maxItems: 10 },
    { name: "机器之心", url: "https://www.jiqizhixin.com/rss", category: "research", maxItems: 10 },
    { name: "36氪AI", url: "https://rsshub.rssforever.com/36kr/search/articles/ai", category: "business", maxItems: 10 },
  ],
  english: [
    { name: "arXiv CS.AI", url: "https://rss.arxiv.org/rss/cs.AI", category: "research", maxItems: 10 },
    { name: "OpenAI", url: "https://openai.com/blog/rss.xml", category: "labs", maxItems: 8 },
    { name: "Anthropic", url: "https://www.anthropic.com/feed.xml", category: "labs", maxItems: 8 },
    { name: "Hacker News AI", url: "https://hnrss.org/frontpage?q=ai+OR+llm+OR+gpt+OR+claude", category: "community", maxItems: 8 },
  ],
};

module.exports = FEEDS;
