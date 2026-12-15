---
title: "Personal Blog & Portfolio：面向求职与科研笔记的极简静态网站"
tagline: "基于 Astro + Tailwind CSS + Unified 构建的零后端个人网站，原生适配双语法 LaTeX 公式、科研宽表格与离线全文搜索。"
period: "2026"
category: "Web / 开源工具"
featured: true
order: 3
metrics:
  - "双语法 KaTeX 零配置兼容"
  - "Pagefind 离线全文搜索 + 快捷键 ⌘K"
  - "纯静态零服务器成本，支持打印导出简历"
stack: ["Astro 5", "TypeScript", "Tailwind CSS", "Unified / KaTeX", "Pagefind"]
links:
  github: "https://github.com/Ye-Jintao/Ye-Jintao.github.io"
---

## 设计初衷

通用博客模板往往存在两个痛点：一是难以兼顾**求职展示（项目亮点 + 在线可打印简历）**与**深度技术阅读**；二是面对包含大量 `\(...\)` / `\[...\]` 公式、矩阵换行 `\\` 以及 20+ 篇论文宽对比表的科研笔记时容易出现公式乱码与排版溢出。

## 核心技术特性

1. **前置双语法公式规范化**：在 CommonMark 解析之前先保护代码块，并将 `\(...\)`、`\[...\]`、多块同行公式及矩阵表达式无损规范化，彻底避免反斜杠被吞或 `\\` 被误判为换行。
2. **零崩溃本地 Markdown 驱动**：拖入任意无 YAML 头部的 `.md` 笔记也能自动解析标题、摘要与目录，且自动兼容正文内使用多个一级标题 `#` 分节的写作习惯。
3. **双引擎离线检索**：生产构建自动生成 Pagefind 全文倒排索引，同时内置 `/search-index.json` 兜底索引，在本地开发与线上部署模式下均可毫秒级响应 `Ctrl+K` 搜索。
4. **求职友好细节**：所有个人信息收口于单个 `src/config/site.ts` 文件；「简历·关于」页面内置 `@media print` 排版样式，既支持直接下载 PDF 简历，也支持浏览器一键打印成洁净的 1～2 页简历。
