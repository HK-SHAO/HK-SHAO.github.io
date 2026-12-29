import { en } from "./en";
import { zh } from "./zh";

export const copy = { zh, en };
export type Locale = keyof typeof copy;
