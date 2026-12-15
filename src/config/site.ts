export interface EducationItem {
  school: string;
  degree: string;
  period: string;
  details: string;
}

export interface ExperienceItem {
  role: string;
  org: string;
  period: string;
  highlights: string[];
  tags: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface PublicationAwardItem {
  title: string;
  venue: string;
  year: string;
  note?: string;
  link?: string;
}

export interface SiteConfig {
  /** 网站标题（显示在浏览器标签页和 SEO 元数据中） */
  title: string;
  /** 你的姓名或常用技术昵称 */
  author: string;
  /** 导航栏左上角短标识 */
  brandShort: string;
  /** 导航栏副标题 */
  brandTitle: string;
  /** 首页 Hero 居中大标题 */
  heroTitle: string;
  /** 首页 Hero 中文副标题 */
  heroSubtitle: string;
  /** 首页 Hero 下方的短定位语 */
  editorialIntro: string;
  /** 首页居中斜体格言/座右铭 */
  editorialQuote: string;
  /** 无头像图片时的简洁字母徽章 */
  avatarText: string;
  /** 一句话研究/求职方向定位 */
  tagline: string;
  /** 首页与简历页个人简介 */
  bio: string;
  /** SEO 默认站点描述 */
  description: string;
  /** 求职状态胶囊（不需要求职展示时把 enabled 设为 false 即可隐藏） */
  jobStatus: {
    enabled: boolean;
    text: string;
  };
  /** 外部社交与简历链接（空字符串会自动隐藏对应按钮） */
  links: {
    github: string;
    email: string;
    scholar: string;
    resumePdf: string;
  };
  /** 教育背景卡片数据 */
  education: EducationItem[];
  /** 科研 / 项目 / 实习经历时间线数据 */
  experience: ExperienceItem[];
  /** 三栏技术栈矩阵数据 */
  skills: SkillGroup[];
  /** 代表论文 / 竞赛与荣誉数据 */
  publicationsAndAwards: PublicationAwardItem[];
}

/**
 * 统一站点与结构化在线简历数据中心
 * 后续修改姓名、联系方式或简历卡片里的文字时，只需改此文件中的中文内容并 git push，
 * 无需修改任何 HTML / CSS 页面布局代码。
 */
export const siteConfig: SiteConfig = {
  title: 'YeJintao | 计算机视觉 · 神经图像压缩个人主页',
  author: 'YeJintao',
  brandShort: 'YeJintao',
  brandTitle: 'Notes & Works',
  heroTitle: 'YeJintao',
  heroSubtitle: '视觉 · 编码 · 求索',
  editorialIntro:
    'Computer Vision · Image Compression · Systems — notes & code that outlast the noise.',
  editorialQuote: '"What I cannot create, I do not understand." — Richard Feynman',
  avatarText: 'YJ',
  tagline: '计算机视觉与神经图像压缩（ICMH）算法研发 · 技术笔记与开源项目',
  bio: '专注于面向人机协同视觉的神经图像压缩（ICMH）、可扩展量化与轻量化模型适配，同时关注工程可复现性与高效算法评测工具链。这里记录我的开源项目、顶会论文深度精读与科研实践复盘。',
  description:
    'YeJintao 的个人技术博客、代表项目作品集与在线简历，涵盖人机视觉图像压缩、计算机视觉算法研究与工程实践。',
  jobStatus: {
    enabled: true,
    text: '正在关注 2027 计算机视觉 / 多媒体算法研发岗位',
  },
  links: {
    github: 'https://github.com/Ye-Jintao',
    email: 'yejintao@tju.edu.cn',
    scholar: '', // 填入你的 Google Scholar 链接后会自动显示
    resumePdf: '/resume.pdf',
  },
  education: [
    {
      school: 'XX 大学（示例，可在 src/config/site.ts 替换为真实院校）',
      degree: '计算机科学与技术 / 电子信息 · 硕士（在读）',
      period: '2024.09 — 2027.06',
      details: '研究方向：面向人机视觉的神经图像压缩（ICMH）、分层可扩展编码与多任务视觉表征。',
    },
    {
      school: 'XX 大学（示例）',
      degree: '计算机科学与技术 · 本科',
      period: '2020.09 — 2024.06',
      details: '主修数据结构与算法、数字图像处理、机器学习、计算机系统与并行计算。',
    },
  ],
  experience: [
    {
      role: '神经图像压缩与人机协同视觉研究',
      org: 'XX 实验室（示例经历，可替换为真实课题组或实习单位）',
      period: '2024.09 — 至今',
      highlights: [
        '系统梳理并复现 Cheng2020-Attn、ELIC、COOL-CHIC 等主流神经图像编解码基座，搭建统一的多任务（COCO 目标检测 / 实例分割 + Kodak 人眼重建）BD-rate 归因评测流程。',
        '研究冻结主干下的轻量化参数适配（LoRA / 嵌入式量化步长预测）与分层码流对齐机制，在严格控制新增参数量与编解码延迟的前提下显著降低机器视觉任务码率开销。',
        '持续输出高密度论文精读笔记与数值推导校验文档，沉淀可复用的实验脚本与可视化对比工具。',
      ],
      tags: ['PyTorch', 'CompressAI', 'ICMH', '目标检测/分割', 'BD-rate'],
    },
    {
      role: '计算机视觉算法实习生（示例）',
      org: 'XX 科技研发团队',
      period: '2025.06 — 2025.09',
      highlights: [
        '负责端侧图像前处理与模型量化压缩调研，将推理显存占用降低 32% 并保持核心检测指标 mAP 波动小于 0.3%。',
        '编写自动化评测与数据看板脚本，将多版本模型横向对比与回归测试周期从天级缩短至小时级。',
      ],
      tags: ['Python', 'ONNX / TensorRT', '模型量化', '工程评测'],
    },
  ],
  skills: [
    {
      category: '视觉算法与深度学习',
      items: [
        'PyTorch',
        '神经图像压缩 (LIC / ICMH)',
        '目标检测与实例分割 (Detectron2 / MMDetection)',
        '参数高效微调 (LoRA / Adapter)',
        '扩散模型与感知优化',
      ],
    },
    {
      category: '图像编解码与多媒体',
      items: [
        'CompressAI',
        '熵编码与上下文建模',
        'VVC / VTM 锚点对比',
        'BD-rate / PSNR / MS-SSIM / LPIPS',
        'INR (COOL-CHIC)',
      ],
    },
    {
      category: '编程语言与工程工具',
      items: ['Python', 'C / C++', 'TypeScript / Astro', 'Linux / Shell', 'Git', 'LaTeX / Markdown'],
    },
  ],
  publicationsAndAwards: [
    {
      title: '（示例占位）Scalable Human-Machine Image Compression via Lightweight Latent Adaptation',
      venue: '投稿中 / 实验室技术报告',
      year: '2026',
      note: '第一作者 · 可在 src/config/site.ts 替换为真实论文发表、专利或竞赛奖项',
    },
    {
      title: '（示例占位）研究生学业一等奖学金 / 优秀科研成果奖',
      venue: 'XX 大学',
      year: '2025',
      note: '专业前 10%',
    },
  ],
};
