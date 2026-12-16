import { PoolroomsRenderer } from "../../../src/renderer";
import { QUALITY_DEFAULT } from "../../../src/render/quality";
import { parseMap } from "../../../src/world/file";
import settings from "./render-settings.json";

async function capture() {
  const { width, height, samples, animation, camera, exposure, vfov } = settings;
  const scene = await parseMap(await (await fetch("./scene.vpool")).arrayBuffer());
  const canvas = document.createElement("canvas");
  document.body.append(canvas);
  const renderer = new PoolroomsRenderer(
    canvas,
    {},
    {
      manual: true,
      hdr: false,
      scene: { world: { ...scene, playMode: "creative" } },
    },
  );
  await renderer.ready;
  renderer.setFilter("none");
  renderer.setCrosshair(false);
  renderer.setDisplay({ shadows: 1, white: 1, peak: 4 });
  renderer.setVfov(vfov);
  renderer.setTaa(true);
  renderer.setExposure(exposure);
  renderer.setCloudCover(0.14);
  renderer.setQuality({
    ...QUALITY_DEFAULT,
    causticGrid: 128,
    cloudSamples: 128,
    shadowSamples: 8,
    opticalInterfaces: 24,
    giBounces: 96,
    reflections: 24,
    taaHistory: 0.94,
    lensWater: 0,
  });
  renderer.patchClock({ time: scene.sky.time, animation, seed: 0, frozen: true });
  await renderer.output.begin({ width, height, hdr: false });
  await renderer.output.render({ time: animation, delta: 0, samples, camera });
  const frame = await renderer.output.read();
  if (!(frame.data instanceof Uint8ClampedArray) || frame.width !== width || frame.height !== height)
    throw new Error("Expected native SDR frame");
  const output = document.createElement("canvas");
  output.width = width;
  output.height = height;
  output.getContext("2d")!.putImageData(new ImageData(frame.data, width, height), 0, 0);
  return output.toDataURL();
}

Object.assign(window, { capturePoster: capture });
