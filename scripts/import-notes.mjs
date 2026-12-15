import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = path.resolve('..');
const outDir = path.resolve('src/content/blog');
fs.mkdirSync(outDir, { recursive: true });

const items = [
  {
    src: path.join(workspaceRoot, '论文阅读总结', 'TALEQ-可学习嵌入式量化人机可扩展压缩.md'),
    dest: 'taleq-scalable-icmh.md',
    fm: `---
title: "TALEQ：可学习嵌入式量化人机可扩展图像压缩"
date: "2026-12-12"
category: "论文精读"
tags: ["ICMH", "可扩展编码", "嵌入式量化", "TCSVT"]
featured: true
summary: "冻结 Cheng2020-Attn 主干，通过超先验零边信息预测逐点正奇数量化步长并配合码字对齐机制，实现机器视觉基础层与人眼重建增强层的分层可扩展压缩。"
---

`,
  },
  {
    src: path.join(workspaceRoot, '论文阅读总结', 'IGDA-ICMH.md'),
    dest: 'igda-inr-icmh.md',
    fm: `---
title: "IGDA：基于重要性引导与低秩克罗内克积的 INR 人机视觉压缩"
date: "2026-12-11"
category: "论文精读"
tags: ["ICMH", "INR", "COOL-CHIC", "LoRA"]
featured: true
summary: "面向隐式神经表示（COOL-CHIC）图像压缩，通过重要性分析分配参数预算，结合 LoRA 网络适配（IGNA）与低秩克罗内克积特征网格适配（IGFA）提升机器视觉性能。"
---

`,
  },
  {
    src: path.join(workspaceRoot, '2025–2026年面向人眼的图像压缩论文与人机视觉借鉴.md'),
    dest: 'human-image-compression-2025-2026-survey.md',
    fm: `---
title: "2025–2026 年面向人眼的图像压缩论文与人机视觉借鉴（27 篇精选）"
date: "2026-12-10"
category: "文献综述"
tags: ["图像压缩", "ICMH", "渐进编码", "扩散先验", "文献综述"]
featured: true
summary: "系统梳理 2025–2026 年 CVPR/ICCV/NeurIPS/ICLR/ICML 及 TPAMI/TIP/TCSVT 共 27 篇代表性图像压缩工作，提炼渐进传输、ROI 比特分配与条件熵复用向人机视觉迁移的可行路径。"
---

`,
  },
];

for (const item of items) {
  const body = fs.readFileSync(item.src, 'utf-8');
  fs.writeFileSync(path.join(outDir, item.dest), item.fm + body, 'utf-8');
  console.log(`Imported ${item.dest} (${body.length} chars)`);
}
