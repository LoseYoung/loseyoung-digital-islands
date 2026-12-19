export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const thumb = (name:string) => basePath + "/thumbs/" + name + ".webp";
export const art = (name:string) => basePath + "/works/" + name + (name === "river" ? ".jpg" : ".webp");

export const islands = [
  { id:"photos", title:"照片岛", name:"Photos Island", type:"摄影", image:"tokyo",
    url:"https://photos-island.lzy793222567.chatgpt.site/" },
  { id:"faerie", title:"妖精国余响", name:"Faerie Britain Echoes", type:"奇幻冒险", image:"forest",
    url:"https://faerie-britain-echoes.lzy793222567.chatgpt.site/" },
  { id:"gridwake", title:"栅域余烬", name:"Gridwake", type:"生存射击", image:"echo",
    url:"https://digital-island-gridwake.lzy793222567.chatgpt.site/" },
  { id:"roamisle", title:"途屿", name:"RoamIsle", type:"协作旅行", image:"river",
    url:"https://roamisle.lzy793222567.chatgpt.site/" },
] as const;
export type Island = typeof islands[number];
