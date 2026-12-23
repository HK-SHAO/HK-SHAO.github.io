export const voxpool = {
  id: "poolrooms",
  home: "/voxpool/",
  paper: "/voxpool/whitepaper/",
} as const;

export const isle = {
  id: "meri-isle",
  home: "/isle/",
  paper: "/isle/whitepaper/",
} as const;

export const workPath = (id: string) => `/works/${id}/`;

export const workRedirects: Record<string, string> = {
  [workPath(voxpool.id)]: voxpool.home,
  [workPath(isle.id)]: isle.home,
  [workPath("musicbox")]: "/musicbox/",
  "/voxpool/capybara/": voxpool.home,
};
