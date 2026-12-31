export const voxpool = {
  id: "poolrooms",
  home: "/voxpool/",
  homeEn: "/voxpool/en/",
  paper: "/voxpool/whitepaper/",
} as const;

export const isle = {
  id: "meri-isle",
  home: "/isle/",
  paper: "/isle/whitepaper/",
} as const;

export const musicbox = { id: "musicbox", home: "/musicbox/", notes: "/musicbox/notes/" } as const;

export const featuredWorks: string[] = [voxpool.id, isle.id, musicbox.id];

export const workPath = (id: string) => `/works/${id}/`;

export const workRedirects: Record<string, string> = {
  [workPath(voxpool.id)]: voxpool.home,
  [workPath(isle.id)]: isle.home,
  [workPath(musicbox.id)]: musicbox.home,
  "/voxpool/capybara/": voxpool.home,
  "/blog/voxpool/": voxpool.home,
};

export const workHref = (id: string) => workRedirects[workPath(id)] ?? workPath(id);
