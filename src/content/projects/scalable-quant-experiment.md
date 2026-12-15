---
title: "Scalable-ICMH：基于自适应步长与轻量适配的分层人机编解码实验框架"
tagline: "探索单码流分层可扩展压缩，在冻结人眼压缩主干的前提下通过轻量潜变量适配服务多类下游视觉任务。"
period: "2025 — 2026"
category: "图像压缩 / CV"
featured: true
order: 2
metrics:
  - "单套分层码流兼顾机器检测与人眼重建"
  - "零边信息自适应量化掩膜预测"
  - "新增可训练参数量 < 1M"
stack: ["PyTorch", "CUDA", "CompressAI", "Hydra", "TensorBoard"]
links:
  github: "https://github.com/your-username/scalable-icmh"
---

> **项目卡片示例提示**：可在 `src/content/projects/scalable-quant-experiment.md` 替换为你的真实研究项目、课程大作业或实习核心项目。

## 解决的核心问题

面向云边协同视觉场景，传统做法往往需要为机器分析与人眼回看分别维护两套独立编解码器或传输双份码流。本项目围绕**嵌入式量化**与**参数高效微调（PEFT）**两条路径开展对比实验：

- **基础层（Base Layer）**：仅传输极低码率的任务关键语义潜变量，直接驱动目标检测与实例分割；
- **增强层（Enhancement Layer）**：在已知基础层条件下通过条件概率对齐补传残差信息，无损恢复原人眼压缩模型的视觉质量。

## 量化梯度代理对比（STE vs AUN）

在冻结编码器、单独训练逐点量化步长 $q$ 时，均匀噪声代理（AUN）会导致梯度退化为纯随机噪声，而直通估计器（STE）保留了真实的归一化量化残差：

$$
f'_{\text{STE}}(x, q) = x + q \cdot \operatorname{stop\_grad}\!\left(\left\lfloor \frac{x}{q} \right\rceil - \frac{x}{q}\right) \implies \frac{\partial f'_{\text{STE}}}{\partial q} = \left\lfloor \frac{x}{q} \right\rceil - \frac{x}{q}
$$

## 阶段性对比记录（模板）

| 实验配置 | 新增参数量 | 码流形态 | 机器任务 BD-rate | 人眼端额外开销 |
| --- | --- | --- | --- | --- |
| 冻结基座 + 步长预测器 | ~0.59M | 单码流两层可扩展 | 显著优于均匀量化 | < 3.5% |
| 冻结基座 + 低秩特征适配 | ~0.48M | 基础流 + 轻量适配参数 | 适配容量按重要性分配 | 0%（人眼支路冻结） |
