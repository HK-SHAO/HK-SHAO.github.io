import { voxpool } from "../../utils/work-routes";
import { en } from "./en";
import { zh } from "./zh";

export const copy = { zh, en };
export type Locale = keyof typeof copy;
export const homes = { zh: voxpool.home, en: voxpool.homeEn };
