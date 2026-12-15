---
title: "本站日常写作、简历替换与 3 分钟免费上线指南"
date: "2026-12-15"
category: "工程实践"
tags: ["Astro", "Markdown", "部署指南"]
featured: false
summary: "介绍如何直接拖入本地 Markdown 笔记（支持双语法 LaTeX 公式与 Mermaid 流程图）、更新个人信息与 PDF 简历，以及零成本部署到 Vercel 或 GitHub Pages。"
---

这是一篇顺手留给你的**使用手册与排版演示文章**（熟悉后可随时删除 `src/content/blog/blog-writing-and-deploy-guide.md`）。

## 1. 日常写文章：支持直接拖入原始 `.md`

在 `personal-site/src/content/blog/` 目录下新建任意 `.md` 文件即可生成新文章：

- **标准写法**（推荐）：在文件顶部写一小段 YAML 元数据，精确控制标题、分类与标签；
- **零配置拖入**：即使像现有笔记那样**完全没有 YAML 头**，构建引擎也会自动提取第一个一级标题作为文章标题、以文件修改时间作为日期，不会报错崩溃。

```yaml
---
title: "你的文章标题"
date: "2026-12-16"
category: "论文精读"
tags: ["ICMH", "PyTorch"]
summary: "一两句话概括核心结论，将显示在首页和文章列表卡片中。"
---
```

## 2. 科研笔记专属排版能力

### 2.1 双语法 LaTeX 数学公式（KaTeX 本地渲染）

无论是行内美元符 `$q_{i-1} = (2m-1)q_i$`，还是反斜杠括号写法 \(\Delta W = BA\) 与块级矩阵：

\[
\mathcal{L}_{\text{RD}} = R(\hat{\boldsymbol{y}}) + \lambda \cdot D(\boldsymbol{x}, \hat{\boldsymbol{x}}), \qquad \hat{\boldsymbol{y}} = \boldsymbol{q} \odot \left\lfloor \frac{\boldsymbol{y} - \boldsymbol{\mu}}{\boldsymbol{q}} \right\rceil + \boldsymbol{\mu}
\]

均在静态构建阶段编译完成，**不依赖外部 CDN**，国内与离线环境同样秒开。

### 2.2 Mermaid 架构与流程图

只需使用 `mermaid` 代码块，系统会自动适配浅色与深色模式：

```mermaid
flowchart LR
    A[本地编写 .md 笔记] --> B[Git Push 到 GitHub]
    B --> C[Astro 静态构建 + KaTeX/Shiki]
    C --> D[Pagefind 离线全文索引]
    D --> E[Vercel / GitHub Pages 免费上线]
```

## 3. 求职前需要替换的 3 处内容

| 需要修改的位置 | 说明 |
| --- | --- |
| `src/config/site.ts` | 修改姓名、研究/求职方向、GitHub/邮箱、教育与项目经历、技能栈 |
| `public/resume.pdf` | 用你导出的正式中文/英文简历 PDF 直接覆盖占位文件 |
| `src/content/projects/` | 将 3 个示例项目替换为你的真实代码仓库、Demo 与科研产出 |

## 4. 3 分钟免费上线到 `https://<你的用户名>.github.io/`

本项目已内置 `.github/workflows/deploy.yml` 与 `public/.nojekyll`，自动识别仓库名并构建 Pagefind 全文搜索索引：

### 方案 A：GitHub Pages（专属 `*.github.io` 域名，推荐）

1. 在 GitHub 新建一个公开仓库，命名为 `<你的GitHub用户名>.github.io`；
2. 在本地 `personal-site` 目录下执行推送：

```bash
git init -b main
git add .
git commit -m "init personal site"
git remote add origin https://github.com/<你的用户名>/<你的用户名>.github.io.git
git push -u origin main
```

3. 打开仓库页面 **Settings → Pages → Source**，选择 **GitHub Actions**，约 1 分钟后即可访问 `https://<你的用户名>.github.io/`。以后每次写完文章 `git push` 即自动更新上线。

### 方案 B：Vercel

直接将同一个 GitHub 仓库导入 [vercel.com](https://vercel.com)，保持默认构建命令 `npm run build`、输出目录 `dist`，即可获得额外的 `*.vercel.app` 镜像网址。
