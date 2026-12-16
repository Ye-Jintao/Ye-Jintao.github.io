# 个人技术博客与求职作品集（YeJintao）

基于 **Astro 5 + Tailwind CSS + Unified/KaTeX + Pagefind** 构建的暖羊皮纸 / 烘焙深棕琥珀美学静态个人网站，已部署于 **GitHub Pages (`https://ye-jintao.github.io/`)**。

## 日常更新只需关心 4 个位置

1. **写文章与论文笔记**：在 `src/content/blog/` 增删 `.md` 文件（原生兼容 `$...$` / `$$...$$` 与 `\(...\)` / `\[...\]` 双语法 KaTeX 公式、Mermaid 流程图与宽表格）。
2. **新增或修改项目**：在 `src/content/projects/` 增删 `.md` 文件。
3. **修改个人信息与在线简历卡片内容**，编辑 `src/config/site.ts`。成果与荣誉中的示例标有 `draft: true`，替换为真实内容并移除该标记后才会展示。
4. **更新下载版 PDF 简历**，直接覆盖 `public/resume.pdf`。文件缺失或仍是模板时，网站自动隐藏下载按钮。

## 本地检查

使用 Node.js 22.18 或更高版本。首次安装依赖运行 `npm ci`，开发预览运行 `npm run dev`。发布前依次运行以下命令。

```powershell
npm run build
npm run verify
npm run verify:browser
```

浏览器检查使用本机 Chrome，覆盖主题切换、窄屏布局、搜索、移动菜单和简历打印。使用 Edge 时，先在 PowerShell 设置 `$env:BROWSER_CHANNEL = 'msedge'`。

每次修改后推送即可在约 1 分钟内自动上线：

```powershell
git add .
git commit -m "update content"
git push
```
