// Locked plant registry. ORDER AND CONTENTS MUST NOT CHANGE once the garden
// collection ships: plants are assigned to tasks by index into this list, so
// reordering or removing entries would silently reassign everyone's garden.
// Add new plants only at the end.

export const COLLECT_GOAL = 5; // owning this many maxes a plant's progress bar

export const PLANTS = [
  // ROW 1 · The Little Greens
  { key: 'row-1-column-1', name: 'Sunny Bloom', collection: 'The Little Greens' },
  { key: 'row-1-column-2', name: 'Clover', collection: 'The Little Greens' },
  { key: 'row-1-column-3', name: 'Peach Blossom', collection: 'The Little Greens' },
  { key: 'row-1-column-4', name: 'Willow Dew', collection: 'The Little Greens' },
  { key: 'row-1-column-5', name: 'Evergreen', collection: 'The Little Greens' },
  { key: 'row-1-column-6', name: 'Cloud Puff', collection: 'The Little Greens' },
  { key: 'row-1-column-7', name: 'Jade Sprout', collection: 'The Little Greens' },
  { key: 'row-1-column-8', name: 'Little Spike', collection: 'The Little Greens' },

  // ROW 2 · The Desert Collection
  { key: 'row-2-column-1', name: 'Prickly Pearl', collection: 'The Desert Collection' },
  { key: 'row-2-column-2', name: 'Desert Dancer', collection: 'The Desert Collection' },
  { key: 'row-2-column-3', name: 'Mochi', collection: 'The Desert Collection' },
  { key: 'row-2-column-4', name: 'Fernwood', collection: 'The Desert Collection' },
  { key: 'row-2-column-5', name: 'Meadow Mist', collection: 'The Desert Collection' },
  { key: 'row-2-column-6', name: 'Olive Branch', collection: 'The Desert Collection' },
  { key: 'row-2-column-7', name: 'Garden Waltz', collection: 'The Desert Collection' },
  { key: 'row-2-column-8', name: 'Honeycomb', collection: 'The Desert Collection' },

  // ROW 3 · The Blooming Garden
  { key: 'row-3-column-1', name: 'Starling', collection: 'The Blooming Garden' },
  { key: 'row-3-column-2', name: 'Rosette', collection: 'The Blooming Garden' },
  { key: 'row-3-column-3', name: 'Peony Belle', collection: 'The Blooming Garden' },
  { key: 'row-3-column-4', name: 'Wildwood', collection: 'The Blooming Garden' },
  { key: 'row-3-column-5', name: 'Dewdrop', collection: 'The Blooming Garden' },
  { key: 'row-3-column-6', name: 'Sage', collection: 'The Blooming Garden' },
  { key: 'row-3-column-7', name: 'Tulip Waltz', collection: 'The Blooming Garden' },
  { key: 'row-3-column-8', name: 'Lotus', collection: 'The Blooming Garden' },

  // ROW 4 · The Enchanted Collection
  { key: 'row-4-column-1', name: 'Morning Grace', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-2', name: 'Golden Crown', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-3', name: 'Buttercup', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-4', name: 'Basil Belle', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-5', name: 'Emerald Flame', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-6', name: 'Pixie Garden', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-7', name: 'Rosebud', collection: 'The Enchanted Collection' },
  { key: 'row-4-column-8', name: 'Forest Sprite', collection: 'The Enchanted Collection' },
];

// Stable string hash (same algorithm Plant.jsx used) so a given task id always
// maps to the same plant.
function hash(s) {
  return [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
}

// Resolve any variant (task id, number, or an explicit plant key) to a registry
// entry. Deterministic: same input -> same plant, every time.
export function resolvePlant(variant) {
  const byKey = PLANTS.find((p) => p.key === variant);
  if (byKey) return byKey;
  const index = (typeof variant === 'number' ? variant : hash(variant)) % PLANTS.length;
  return PLANTS[index];
}

export function plantByKey(key) {
  return PLANTS.find((p) => p.key === key) ?? null;
}
