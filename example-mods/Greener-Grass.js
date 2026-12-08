// KitaBlox JavaScript data-mod example.
// This sample registers two custom items and one placeable, mineable block.
globalThis.KitaBloxMod = {
  metadata: {
    name: "Greener Grass",
    version: "0.2.0",
    author: "KitaBlox Community",
    description: "Adds a small glowing garden block and a berry."
  },
  items: [
    { id: "example:glow_berry", name: "Glow Berry", maxStack: 64, foodPoints: 2, foodSaturation: 0.4 },
    { id: "example:glow_moss", name: "Glow Moss", maxStack: 64, placesBlock: "example:glow_moss" }
  ],
  blocks: [
    {
      id: "example:glow_moss",
      name: "Glow Moss",
      textureTile: 37,
      hardness: 0.3,
      resistance: 0.3,
      transparent: true,
      emitLight: 5,
      itemId: "example:glow_moss",
      drops: [{ item: "example:glow_berry", count: 1 }]
    }
  ]
};
