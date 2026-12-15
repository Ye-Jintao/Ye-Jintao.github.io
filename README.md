# 个人技术博客与求职作品集（YeJintao）

基于 **Astro 5 + Tailwind CSS + Unified/KaTeX + Pagefind** 构建的暖羊皮纸 / 烘焙深棕琥珀美学静态个人网站，已部署于 **GitHub Pages (`https://ye-jintao.github.io/`)**。

## 日常更新只需关心 4 个位置

1. **写文章与论文笔记**：在 `src/content/blog/` 增删 `.md` 文件（原生兼容 `$...$` / `$$...$$` 与 `\(...\)` / `\[...\]` 双语法 KaTeX 公式、Mermaid 流程图与宽表格）。
2. **新增或修改项目**：在 `src/content/projects/` 增删 `.md` 文件。
3. **修改个人信息与在线简历卡片内容**：编辑 `src/config/site.ts` 中的文本数据（保留了教育卡片、时间线圆点、三栏技能矩阵等结构化排版）。
4. **更新下载版 PDF 简历**：直接覆盖 `public/resume.pdf`。

每次修改后推送即可在约 1 分钟内自动上线：

```powershell
git add .
git commit -m "update content"
git push
```
