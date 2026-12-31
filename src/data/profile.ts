export type TimelineItem = {
  period: string;
  title: string;
  detail?: string;
};

const bytedance = { period: "2025.10 — 至今", title: "字节跳动", detail: "研发" };
const tencent = { period: "2021.07 — 2025.10", title: "腾讯", detail: "研发，含在校实习" };
const university = { period: "2020.09 — 2024.06", title: "华南师范大学", detail: "人工智能学院 · 软件工程" };

export const milestones = [bytedance, tencent, university];

export const roles: TimelineItem[] = [
  bytedance,
  tencent,
  { period: "2022.09 — 2023.06", title: "华南师大软件协会 · 会长", detail: "创建椰风游戏开发社" },
  { period: "2022.07 — 2022.09", title: "Cocos · 实习", detail: "游戏优化、原型开发与社区运营" },
  { period: "2021.09 — 2022.06", title: "华南师大软件协会技术部 · 部长", detail: "搭建解密平台，组织讲座与课程" },
  university,
];

export const awards = [
  { value: "全球第一名", label: "Taichi Hackathon 2022 · 高性能计算" },
  { value: "全球三等奖", label: "华为 ICT 大赛创新赛 · 全国一等奖（2022）" },
  { value: "最佳玩法奖", label: "CUSGA 中国大学生游戏开发创作大赛（2022）" },
  { value: "全国一等奖", label: "腾讯 × 清华高校微信小程序应用开发赛 · 游戏类第一名（2021）" },
];

export const skills = [
  { period: "语言", title: "TypeScript、Python、Java、C#、Go、MoonBit、Lua、SQL" },
  { period: "客户端", title: "React、Vue、Svelte、Android、Electron、Tauri、Flutter" },
  { period: "服务与数据", title: "Node.js、Bun、PostgreSQL、MySQL、Redis、MongoDB" },
  { period: "图形与游戏", title: "WebGPU、WebGL、GLSL、HLSL、Taichi、Godot、Unity、Cocos" },
  { period: "工程", title: "Docker、Kubernetes、CI/CD、可观测性" },
];
