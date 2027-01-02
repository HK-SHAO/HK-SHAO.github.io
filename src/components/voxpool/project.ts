import { getEntry } from "astro:content";
import { voxpool } from "../../utils/work-routes";

const project = await getEntry("entries", voxpool.id);
if (!project?.data.website) throw new Error("体素池核条目缺少网页版地址");

export const {
  title: voxpoolName,
  description: voxpoolDescription,
  website: voxpoolWeb,
  updatedAt: voxpoolUpdatedAt,
} = project.data;
