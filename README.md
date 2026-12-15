# 个人技术博客与求职作品集（Personal Site）

基于 **Astro 5 + Tailwind CSS + Unified/KaTeX + Pagefind** 构建的暖羊皮纸 / 烘焙深棕琥珀美学静态个人网站，内置 **GitHub Pages (`*.github.io`) 自动部署流水线**。

## 本地运行与构建

```powershell
cd personal-site
npm install
npm run dev      # 本地实时预览（http://localhost:4321）
npm run build    # 构建静态站点并生成 Pagefind 离线全文索引
npm run preview  # 预览构建产物
```

## 日常维护只需关心 3 个位置

1. **个人信息、格言与简历内容**：编辑 `src/config/site.ts`。
2. **正式 PDF 简历**：将你的简历导出为 `resume.pdf`，直接覆盖 `public/resume.pdf`。
3. **写文章与加项目**：
   - 新文章放进 `src/content/blog/*.md`（原生兼容 `$...$` / `$$...$$` 与 `\(...\)` / `\[...\]` 双语法 KaTeX 公式、Mermaid 流程图、宽表格；无 YAML 头也可自动解析）。
   - 新项目放进 `src/content/projects/*.md`。

## 3 分钟部署到 `https://<你的用户名>.github.io/`

本项目已内置 `.github/workflows/deploy.yml` 与 `public/.nojekyll`，自动识别仓库名并配置根路径或子路径：

1. 在 GitHub 新建一个公开仓库，命名为 **`<你的GitHub用户名>.github.io`**（例如 `zhangsan.github.io`）。
2. 在 `personal-site` 目录下推送代码：
   ```powershell
   cd personal-site
   git init -b main
   git add .
   git commit -m "init personal site"
   git remote add origin https://github.com/<你的用户名>/<你的用户名>.github.io.git
   git push -u origin main
   ```
3. 打开 GitHub 仓库页面：**Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。等待约 1 分钟，即可通过 **`https://<你的用户名>.github.io/`** 访问你的专属主页，之后每次 `git push` 自动更新！
