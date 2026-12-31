import type { zh } from "./zh";

export const en = {
  lang: "en",
  language: "English",
  ogLocale: "en_US",
  name: "VOXPOOL",
  brand: "VOXPOOL",
  description:
    "Build a voxel pool in your browser. Explore 12 maps, adjust the sunlight and photograph reflections on the water.",
  cover: "VOXPOOL, a red and yellow glass marble suspended in a blue swimming pool",
  skip: "Skip to content",
  paper: "White paper",
  author: "HK-SHAO",
  hero: {
    alt: "A red and yellow glass marble reflects the blue tiles underwater",
    intro: "Build a pool, block by block.",
    launch: "Play in browser",
    film: "My Pool",
    requires: "Requires WebGPU",
    toy: "Try Bilibili Toy",
  },
  glyphs: {
    title: "One pool, one character",
    body: "Sixteen blocks across, just enough for a Chinese character. Carve “water” into the floor, “light” into a wall and “sky” into the roof. Let the sun and the Milky Way fill the strokes.",
    water: {
      title: "Water below",
      alt: "Overhead view of a pool shaped like the character for water, with a rubber duck in a swim ring",
    },
    light: {
      title: "Light ahead",
      alt: "The sun shines through the crossing strokes of the character for light in a red wall above a floating duck",
    },
    sky: {
      title: "Sky above",
      alt: "From the dark pool, the Milky Way shines through a skylight shaped like the character for sky",
    },
  },
  maps: {
    title: "Built-in maps",
    select: "Choose a map",
    enlarge: (name: string) => `View ${name} at full size`,
    items: {
      oculus: { name: "Oculus", note: "Ripples of light dance across the ceiling beneath the skylight." },
      sunbreak: { name: "Sunbreak", note: "Watch the sun rise over a sea of clouds beyond the arch." },
      cascade: { name: "Hanging Tide", note: "Climb the tower to see the Milky Way from a pool in the clouds." },
      abyss: { name: "Abyss", note: "Dive deep and watch the platform waver above you." },
      ember: { name: "Ember Court", note: "Follow the red wall up to the bridge overlooking the long pool." },
      aeropolis: { name: "Aeropolis", note: "Look through the glass floor of the canal at the clouds below." },
      hearth: { name: "Christmas by the Fire", note: "Listen to “We Wish You a Merry Christmas” by the fire." },
      snowbell: { name: "Christmas Meadow", note: "Walk under the trees and watch the grass bend underfoot." },
      bonbon: { name: "Sugar Plum Pavilion", note: "Reflections of pink glass pillars sway with the ripples." },
      pool: { name: "Poolrooms", note: "Sunlight slants through high windows into the shallows." },
      cornell: { name: "Cornell Box", note: "Light bouncing off the walls tints the white pillars." },
      backrooms: { name: "Backrooms", note: "Grab a flashlight and find the shaft to the lower level." },
    },
  },
  objects: {
    title: "Sink or float?",
    body: "Drop both balls into the pool at once. The hollow metal ball floats. The glass marble sinks to the bottom.",
    enlarge: "View the poolside objects at full size",
    alt: "A duck sits in a swim ring beside a red balloon. A soccer ball, a play ball, a hollow metal ball, a glass marble and a flashlight line the pool’s edge.",
  },
  sky: {
    title: "Day and night in Aeropolis",
    body: "From the canal, watch the sun, moon, stars and clouds move in real time. To see the Milky Way, in Creative mode, open Sky under Scene, set the time to midnight and turn down cloud cover.",
    daylight: "Blue sky and billowing clouds reflected in a canal in Aeropolis",
    stars: "The Milky Way stretches across two beams above the canal at night",
    enlarge: (time: string) => `Enlarge the ${time} sky`,
    clouds: (cover: string) => `${cover} cloud cover`,
  },
  backrooms: {
    title: "Into the Backrooms",
    body: "Drop down the shaft and look for a pool. In Survival mode, slimes chase you in packs. Drive them back with your flashlight or jump in. Slimes dissolve in water.",
    alt: "The flashlight reveals a slime blocking the hall. In the dark, only its silhouette and the yellow glow from a doorway on the right remain.",
    flashlight: "Flashlight",
  },
  snapshots: {
    title: "Poolside snapshots",
    body: "A midnight wake-up call. Christmas lights at dusk. A slime in the doorway. Each scene was built and photographed in VOXPOOL, with no retouching.",
    flashlight: {
      title: "Lights off, please",
      alt: "A flashlight catches a flock of rubber ducks on the lawn at night, all staring into the camera",
    },
    christmas: {
      title: "Stay a little longer",
      alt: "A duck floats at dusk as Christmas trees light up both sides of the pool and the hillside beyond",
    },
    slime: {
      title: "Excuse me",
      alt: "A rubber duck waits beside a translucent slime blocking the doorway from a yellow room to a blue pool",
    },
  },
  poster: {
    title: "Plunge",
    enlarge: "View the Plunge poster at full size",
    watch: "Watch the splash",
    alt: "VOXPOOL poster showing colorful metal balls rolling down white tile steps into the pool",
    body: "108 hollow metal balls roll down the steps, hit the water and bob back up. From the waterline, you can see the skylight and the pool floor in a single reflection.",
    render: "VOXPOOL rendered this image at 3,600 × 4,800 pixels with 64 samples per pixel.",
    save: "Save poster",
  },
  community: {
    title: "Come say hello",
    qq: "QQ group",
    copied: "Group ID copied. Search for it in QQ to join.",
  },
} satisfies typeof zh;
