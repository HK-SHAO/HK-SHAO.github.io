import { voxpoolLinks } from "./voxpool-links";

export const isle = {
  id: "meri-isle",
  home: "/isle/",
  paper: "/isle/whitepaper/",
} as const;

export const workPath = (id: string) => `/works/${id}/`;

export const workRedirects: Record<string, string> = {
  [workPath("poolrooms")]: voxpoolLinks.home,
  [workPath(isle.id)]: isle.home,
  [workPath("musicbox")]: "/musicbox/",
  "/voxpool/capybara/": voxpoolLinks.home,
};
