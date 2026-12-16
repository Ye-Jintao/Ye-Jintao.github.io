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
  draft?: boolean;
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
  title: 'YeJintao | LIC · AI4codec 个人主页',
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
    text: '正在关注 2028 视频编解码算法研发实习岗位',
  },
  links: {
    github: 'https://github.com/Ye-Jintao',
    email: 'yejintao@tju.edu.cn',
    scholar: '', // 填入你的 Google Scholar 链接后会自动显示
    resumePdf: '/resume.pdf',
  },
  education: [
    {
      school: '天津大学',
      degree: '信息与通信工程 · 硕士（在读）',
      period: '2026.09 — 2029.06',
      details: '研究方向：面向人机视觉的神经图像压缩（ICMH）、分层可扩展编码与多任务视觉表征。',
    },
    {
      school: '东北大学',
      degree: '通信工程 · 本科',
      period: '2022.09 — 2026.06',
      details: '主修数据结构与算法、C/C++ 编程、信息论、数字信号处理、通信原理。',
    },
  ],
  experience: [
    {
      role: '见习软件工程师',
      org: '东软睿驰汽车技术（沈阳）有限公司 NeuSAR CP产品事业部',
      period: '2025.10 — 2026.02',
      highlights: [
        '参与 NeuSAR CP 底层通信栈（Com / Can / Eth）等嵌入式 C 模块的研发验证，逆向梳理底层源码的跨模块依赖与分支逻辑，使用 Enterprise Architect 绘制函数调用拓扑与控制流图。',
        '基于 VectorCAST 开展函数级白盒单元测试，通过桩函数解耦外部依赖，针对复杂条件判定、指针判空及数值边界构造测试用例，达成车规级语句/分支/MC/DC 覆盖率要求并协助验证模块逻辑正确性。',
        '参与本田汽车合作项目，负责技术需求规格文档的编写、校对与规范化版本管理，完善需求条目与技术文档的完整性及可追溯性。',
      ],
      tags: ['Embedded C', 'VectorCAST测试', '控制流与架构梳理', '规范文档管理'],
    },
  ],
  skills: [
    {
      category: '视觉算法与深度学习',
      items: [
        'VAE / Transformer / Diffusion',
        '分层可扩展编码',
        '轻量化参数适配 (LoRA / Adapter)',
      ],
    },
    {
      category: '多媒体编解码',
      items: [
        '视频编解码:AVC、HEVC、VVC、AV1、AVS、AV2',
        '端到端学习式图像压缩',
        'AI4Codec'
      ],
    },
    {
      category: '编程语言与工程工具',
      items: ['Python', 'C / C++', 'Linux / Shell', 'Git','Codex / Antigravity / DSH'],
    },
  ],
  publicationsAndAwards: [
    {
      draft: true,
      title: '（示例占位）Scalable Human-Machine Image Compression via Lightweight Latent Adaptation',
      venue: '投稿中 / 实验室技术报告',
      year: '2026',
      note: '第一作者 · 可在 src/config/site.ts 替换为真实论文发表、专利或竞赛奖项',
    },
    {
      draft: true,
      title: '（示例占位）研究生学业一等奖学金 / 优秀科研成果奖',
      venue: 'XX 大学',
      year: '2025',
      note: '专业前 10%',
    },
  ],
};
