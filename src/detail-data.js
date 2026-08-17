import skaterStyleUrl from "./assets/project-skater-style.png";
import youthUnlimitedUrl from "./assets/project-youth-unlimited.png";
import actionPoseUrl from "./assets/project-action-pose-current.png";
import aboutMeUrl from "./assets/project-about-me.png";
import skateJumpUrl from "./assets/project-skate-jump.png";
import puploopPixelUrl from "./assets/project-puploop-pixel.png";
import eatFirstSceneUrl from "./assets/project-eat-first-scene.png";
import folderPoseUrl from "./assets/folder-card-pose.png";
import folderYouthUrl from "./assets/folder-card-youth.png";

export const slugOrder = ["ui-design", "youth", "leshan", "portfolio", "comment", "puploop"];

export const detailData = {
  "ui-design": {
    title: "UI Design",
    eyebrow: "Interface · Visual",
    accent: "#ff5438",
    lead: "界面与视觉设计实践，关注信息层级、交互节奏与细节质感。",
    hero: skaterStyleUrl,
    blocks: [
      {
        type: "text",
        heading: "让界面会说话",
        body: "用克制的排版与明确的层级，把复杂功能收拢成顺手的日常操作。",
      },
      { type: "image", image: folderYouthUrl, caption: "Visual · 视觉稿占位" },
    ],
    gallery: [
      { image: skaterStyleUrl, label: "UI", meta: "Interface" },
      { image: youthUnlimitedUrl, label: "LAYOUT", meta: "Layout" },
      { image: puploopPixelUrl, label: "DETAIL", meta: "Detail" },
    ],
  },
  youth: {
    title: "Youth",
    eyebrow: "Visual · Poster",
    accent: "#a6dc39",
    lead: "以青春为题的视觉实验，探索色彩、排版与情绪的张力。",
    hero: youthUnlimitedUrl,
    blocks: [
      {
        type: "text",
        heading: "能量先于规则",
        body: "先用高饱和撞色和手写感字体抓住情绪，再让信息在视觉节奏中慢慢浮现。",
      },
      { type: "image", image: eatFirstSceneUrl, caption: "Poster · 海报占位" },
    ],
    gallery: [
      { image: youthUnlimitedUrl, label: "YOUTH", meta: "Visual Poster" },
      { image: skaterStyleUrl, label: "MOOD", meta: "Mood" },
      { image: actionPoseUrl, label: "TYPE", meta: "Typography" },
    ],
  },
  leshan: {
    title: "Leshan",
    eyebrow: "Place · Story",
    accent: "#3188df",
    lead: "以乐山为题的在地叙事，把城市记忆转译成图像语言。",
    hero: actionPoseUrl,
    blocks: [
      {
        type: "text",
        heading: "在地即素材",
        body: "从街巷、山水到烟火气，提取最能代表地方的视觉符号。",
      },
      { type: "image", image: folderPoseUrl, caption: "Scene · 场景占位" },
    ],
    gallery: [
      { image: actionPoseUrl, label: "LESHAN", meta: "Place Story" },
      { image: aboutMeUrl, label: "PORTRAIT", meta: "Portrait" },
      { image: skateJumpUrl, label: "CITY", meta: "City" },
    ],
  },
  portfolio: {
    title: "Portfolio",
    eyebrow: "Selected · Work",
    accent: "#12b8ad",
    lead: "精选作品合集，呈现从概念到落地的完整设计路径。",
    hero: aboutMeUrl,
    blocks: [
      {
        type: "text",
        heading: "少即是多",
        body: "每个项目只保留最关键的一帧，让作品自己说话。",
      },
      { type: "image", image: puploopPixelUrl, caption: "Work · 作品占位" },
    ],
    gallery: [
      { image: aboutMeUrl, label: "PORTFOLIO", meta: "Selected Work" },
      { image: skateJumpUrl, label: "CASE", meta: "Case" },
      { image: youthUnlimitedUrl, label: "VISUAL", meta: "Visual" },
    ],
  },
  comment: {
    title: "Comment",
    eyebrow: "Social · Voice",
    accent: "#a8dc36",
    lead: "围绕评论与表达的设计探索，让用户的声音被看见。",
    hero: skateJumpUrl,
    blocks: [
      {
        type: "text",
        heading: "表达需要形状",
        body: "把抽象的观点具象成可交互的视觉容器，降低表达门槛。",
      },
      { type: "image", image: skaterStyleUrl, caption: "Voice · 表达占位" },
    ],
    gallery: [
      { image: skateJumpUrl, label: "COMMENT", meta: "Social Voice" },
      { image: folderYouthUrl, label: "TALK", meta: "Talk" },
      { image: eatFirstSceneUrl, label: "FEED", meta: "Feed" },
    ],
  },
  puploop: {
    title: "PupLoop",
    eyebrow: "Product · Loop",
    accent: "#7946e8",
    lead: "像素风产品课题研究，用循环隐喻真实的闭环体验。",
    hero: puploopPixelUrl,
    blocks: [
      {
        type: "text",
        heading: "把流程变成玩法",
        body: "用像素与循环隐喻真实的闭环体验，让用户在「玩」中理解产品逻辑。",
      },
      { type: "image", image: actionPoseUrl, caption: "Pixel · 像素占位" },
    ],
    gallery: [
      { image: puploopPixelUrl, label: "PUPLOOP", meta: "Product Loop" },
      { image: youthUnlimitedUrl, label: "LOOP", meta: "Loop" },
      { image: aboutMeUrl, label: "SYSTEM", meta: "System" },
    ],
  },
};
