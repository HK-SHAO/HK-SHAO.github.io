export const musicboxLinks = {
  home: "/musicbox/",
  notes: "/musicbox/notes/",
  toy: "https://www.bilibili.com/toy/mb/index.html",
  scoreCredits: "/musicbox/credits.txt",
  voxpool: "/voxpool/",
  web: import.meta.env.PUBLIC_MUSICBOX_WEB_READY === "false" ? undefined : "https://musicbox.shao.fun/",
} as const;
