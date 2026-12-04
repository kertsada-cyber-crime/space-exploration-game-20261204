// Seeded random numbers, so a screenshot scene always plays the same way.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeStarfield(random, count, width, height) {
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: random() * width,
      y: random() * height,
      size: 0.6 + random() * 1.8,
      twinkle: random() * Math.PI * 2,
      warm: random() < 0.25,
    });
  }
  return stars;
}
