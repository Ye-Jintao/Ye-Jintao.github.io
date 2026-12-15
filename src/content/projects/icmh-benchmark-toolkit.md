---
title: "ICMH-Eval：人机视觉图像压缩统一评测与 BD-rate 归因工具箱"
tagline: "面向人机协同图像压缩（ICMH）的标准化评测脚本套件，自动对齐不同人眼基座锚点并拆解真实 BD-rate 增益来源。"
period: "2026"
category: "图像压缩 / CV"
featured: true
order: 1
metrics:
  - "支持 6 类主流 LIC 基座锚点对齐"
  - "一键输出 COCO 检测/分割 + Kodak PSNR 曲线"
  - "自动拆解冻结主干 vs 重训解码器增益"
stack: ["PyTorch", "CompressAI", "Detectron2", "Python", "Matplotlib"]
links:
  github: "https://github.com/your-username/icmh-eval"
---

> **项目卡片示例提示**：这是一个结合你 ICMH 研究方向预置的代表项目模板。你可以在 `src/content/projects/icmh-benchmark-toolkit.md` 中直接修改为你的真实课题或开源仓库。

## 项目背景与痛点

在复现和对比人机视觉图像压缩（Image Compression for Machines and Humans, ICMH）论文时，经常会遇到三类隐性不公平问题：

1. **基座锚点不统一**：不同论文分别基于 `Cheng2020-Attn`、`Lu2022-TIC`、`ELIC` 或不同版本的 `VTM`，直接横向对比 BD-rate 会产生 `2% ~ 10%` 的偏移；
2. **增益来源混淆**：难以直观区分「轻量适配器本身在冻结主干下的净增益」与「重训专用任务解码器带来的参数/算力红利」；
3. **系统开销缺失**：常规评测脚本只报 `bpp` 与 `mAP`，容易遗漏新增参数量、编码/解码实测时延与码流可扩展形态。

## 核心架构

```mermaid
flowchart LR
    I[输入图像集 Kodak / COCO] --> E[统一编解码器封装]
    E --> B1[基础层 / 机器支路重建]
    E --> B2[增强层 / 人眼支路重建]
    B1 --> T1[Faster R-CNN / Mask R-CNN 推理]
    B2 --> T2[PSNR / MS-SSIM / LPIPS]
    T1 --> R[BD-rate 与复杂度归因报告]
    T2 --> R
```

## 关键实现与工程亮点

- **统一评测接口**：封装 `CompressAI` 与自定义编解码器为一致的 `encode / decode / measure_latency` 接口，自动记录 GPU 同步后的真实编解码耗时。
- **严谨的 BD-rate 计算**：基于 Bjontegaard cubic interpolation 对齐相同锚点曲线，自动校验码率重叠区间并输出 Markdown 汇总表与高清矢量 R-D 曲线图。

```python
# 示例：统一记录码率、任务精度与真实编解码时延
result = evaluator.run(
    codec=model,
    dataset="coco2017_val",
    tasks=["faster_rcnn_r50_fpn", "mask_rcnn_r50_fpn"],
    anchor="cheng2020_attn",
)
print(result.to_markdown_table())
```
