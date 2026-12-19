export const islands = [
  {
    id: "photos",
    name: "Photos Island",
    title: ["Photos", "Island"],
    label: "照片岛",
    category: "Photography",
    description: "把旅途中偶然遇见的光，收进一册私人影像集。",
    url: "https://photos-island.lzy793222567.chatgpt.site/",
    experiment: "暗房显影",
    hint: "用光刷擦亮底片，也可以用自己的照片。",
    coverAlt: "月光下的相机与底片",
  },
  {
    id: "faerie",
    name: "Faerie Britain Echoes",
    title: ["Faerie Britain", "Echoes"],
    label: "妖精国余响",
    category: "Fantasy / RPG",
    description: "循着林间的微光，重访妖精国的故事与遗迹。",
    url: "https://faerie-britain-echoes.lzy793222567.chatgpt.site/",
    experiment: "林间符文",
    hint: "在雾里画下月环、微风和星芒。",
    coverAlt: "苔藓之间的月亮刻印",
  },
  {
    id: "gridwake",
    name: "Gridwake",
    title: ["Grid", "wake"],
    label: "栅域余烬",
    category: "Sci-Fi / FPS",
    description: "穿过沉寂的哨站，在像素战场里寻找最后的信标。",
    url: "https://digital-island-gridwake.lzy793222567.chatgpt.site/",
    experiment: "六点瞄准",
    hint: "依次点亮六个靶心，挑战自己的纪录。",
    coverAlt: "夜色里亮起的环形标靶",
  },
  {
    id: "roamisle",
    name: "RoamIsle",
    title: ["Roam", "Isle"],
    label: "途屿",
    category: "AI Travel",
    description: "告诉 AI 你想去哪，一起规划下一段旅程。",
    url: "https://roamisle.lzy793222567.chatgpt.site/",
    experiment: "旅行路线纸",
    hint: "排好四站的顺序，在月落之前送达一封信。",
    coverAlt: "海图上摊开的黄铜指南针",
  },
] as const;

export type Island = (typeof islands)[number];
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const sceneUrl = (id: Island["id"]) => `${basePath}/nocturnes/${id}.webp`;
