export const islands = [
  {
    id: "photos",
    name: "Photos Island",
    title: ["Photos", "Island"],
    label: "照片岛",
    category: "Photography",
    url: "https://photos-island.lzy793222567.chatgpt.site/",
    experiment: "暗房显影",
    hint: "用光刷显影，保留你选择的明暗。",
    coverAlt: "月光下的相机与底片",
  },
  {
    id: "faerie",
    name: "Faerie Britain Echoes",
    title: ["Faerie Britain", "Echoes"],
    label: "妖精国余响",
    category: "Fantasy / RPG",
    url: "https://faerie-britain-echoes.lzy793222567.chatgpt.site/",
    experiment: "林间符文",
    hint: "在雾中描绘月环、微风和星芒。",
    coverAlt: "苔藓之间的月亮刻印",
  },
  {
    id: "gridwake",
    name: "Gridwake",
    title: ["Grid", "wake"],
    label: "栅域余烬",
    category: "Sci-Fi / FPS",
    url: "https://digital-island-gridwake.lzy793222567.chatgpt.site/",
    experiment: "六点瞄准",
    hint: "连续命中六个目标，比较用时。",
    coverAlt: "夜色里亮起的环形标靶",
  },
  {
    id: "roamisle",
    name: "RoamIsle",
    title: ["Roam", "Isle"],
    label: "途屿",
    category: "AI Travel",
    url: "https://roamisle.lzy793222567.chatgpt.site/",
    experiment: "旅行路线纸",
    hint: "调整站序，赶在月落前送信。",
    coverAlt: "海图上摊开的黄铜指南针",
  },
] as const;

export type Island = (typeof islands)[number];
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const sceneUrl = (id: Island["id"]) => `${basePath}/nocturnes/${id}.webp`;
