import egg1 from "./assets/egg-1.png";
import egg2 from "./assets/egg-2.png";
import egg3 from "./assets/egg-3.png";
import egg4 from "./assets/egg-4.png";
import egg5 from "./assets/egg-5.png";

export const slugOrder = ["youth", "eat-first", "action-pose", "skater", "puploop-pixel", "skate-jump"];

export const detailData = {
  youth: {
    title: "YOUTH",
    eyebrow: "Visual · Poster",
    accent: "#ffca38",
    lead: "以青春为题的视觉实验，探索色彩、排版与情绪的张力。",
    hero: egg1,
    blocks: [
      {
        type: "text",
        heading: "能量先于规则",
        body: "先用高饱和撞色和手写感字体抓住情绪，再让信息在视觉节奏中慢慢浮现。",
      },
      { type: "image", image: egg2, caption: "Process · 过程稿占位" },
    ],
    gallery: [
      { image: egg1, label: "YOUTH", meta: "Visual Poster" },
      { image: egg2, label: "PROCESS", meta: "Draft" },
      { image: egg3, label: "DETAIL", meta: "Close-up" },
    ],
  },
  "eat-first": {
    title: "EAT FIRST",
    eyebrow: "Food · Experience",
    accent: "#f35c68",
    lead: "围绕「先吃」概念的食物体验设计，从视觉到互动界面的完整构思。",
    hero: egg2,
    blocks: [
      {
        type: "text",
        heading: "从食欲到体验",
        body: "把「吃」的本能冲动转化为可触摸、可参与的视觉语言。",
      },
      { type: "image", image: egg3, caption: "Scene · 场景占位" },
    ],
    gallery: [
      { image: egg2, label: "EAT FIRST", meta: "Food Experience" },
      { image: egg3, label: "SCENE", meta: "Context" },
      { image: egg4, label: "UI", meta: "Interface" },
    ],
  },
  "action-pose": {
    title: "ACTION POSE",
    eyebrow: "Character · Shot",
    accent: "#8fc8ff",
    lead: "角色定格镜头研究，捕捉动作瞬间的张力与姿态。",
    hero: egg3,
    blocks: [
      {
        type: "text",
        heading: "从 Pose 读动作",
        body: "关键帧决定动作的叙事性，让一帧静态也能读出「下一秒」。",
      },
      { type: "image", image: egg4, caption: "Pose · 姿态占位" },
    ],
    gallery: [
      { image: egg3, label: "ACTION POSE", meta: "Character Shot" },
      { image: egg4, label: "POSE", meta: "Key Frame" },
      { image: egg5, label: "COLOR", meta: "Color Study" },
    ],
  },
  skater: {
    title: "SKATER",
    eyebrow: "Style · Frame",
    accent: "#63c6ba",
    lead: "滑板风格帧设计，街头文化与动态线条的碰撞。",
    hero: egg4,
    blocks: [
      {
        type: "text",
        heading: "动态线条",
        body: "用倾斜、速度线与高对比色块表现滑板的自由与速度。",
      },
      { type: "image", image: egg5, caption: "Style · 风格占位" },
    ],
    gallery: [
      { image: egg4, label: "SKATER", meta: "Style Frame" },
      { image: egg5, label: "LINE", meta: "Motion Line" },
      { image: egg1, label: "COLOR", meta: "Palette" },
    ],
  },
  "puploop-pixel": {
    title: "PUPLOOP PIXEL",
    eyebrow: "Game · Study",
    accent: "#3ac16f",
    lead: "像素风游戏课题研究，复古颗粒感与现代玩法的结合。",
    hero: egg5,
    blocks: [
      {
        type: "text",
        heading: "把流程变成玩法",
        body: "用像素与循环隐喻真实的闭环体验，让用户在「玩」中理解产品逻辑。",
      },
      { type: "image", image: egg1, caption: "Pixel · 像素占位" },
    ],
    gallery: [
      { image: egg5, label: "PUPLOOP PIXEL", meta: "Game Study" },
      { image: egg1, label: "LOOP", meta: "Service Design" },
      { image: egg2, label: "SCENE", meta: "Food Experience" },
    ],
  },
  "skate-jump": {
    title: "SKATE JUMP",
    eyebrow: "Motion · Study",
    accent: "#f48a73",
    lead: "跳跃动作的 Motion 研究，拆解力量传递与节奏。",
    hero: egg1,
    blocks: [
      {
        type: "text",
        heading: "力量与节奏",
        body: "从起跳到滞空，分析重心转移与动作幅度，让动态更有说服力。",
      },
      { type: "image", image: egg2, caption: "Jump · 跳跃占位" },
    ],
    gallery: [
      { image: egg1, label: "SKATE JUMP", meta: "Motion Study" },
      { image: egg2, label: "FORCE", meta: "Energy Flow" },
      { image: egg3, label: "TIMING", meta: "Rhythm" },
    ],
  },
};
