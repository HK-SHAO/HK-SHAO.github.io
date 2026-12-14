import { getEntry } from "astro:content";
import { isle } from "./work-routes";

const project = await getEntry("entries", isle.id);
if (!project?.data.updatedAt || !project.data.website) throw new Error("美丽岛条目缺少更新日期或游戏地址");

export const { title: isleName, description: isleDescription, website: islePlayUrl, updatedAt } = project.data;
