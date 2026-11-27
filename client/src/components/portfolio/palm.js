// Procedural palm frond: returns SVG path strings (one per leaflet) in a 0..100 box,
// base near (4, 96) curving to the tip near (96, 8). Pure maths, no assets.
export function frondPaths({ leaflets = 26, curve = 0.35, spread = 1 } = {}) {
  const P0 = [4, 96], P2 = [96, 8];
  const P1 = [P0[0] + 8, P0[1] - 58 - curve * 30];
  const at = (t) => [
    (1 - t) ** 2 * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0],
    (1 - t) ** 2 * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1],
  ];
  const tan = (t) => {
    const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
    const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
    const l = Math.hypot(dx, dy);
    return [dx / l, dy / l];
  };
  const out = [`M${P0[0]} ${P0[1]}Q${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`];
  for (let i = 0; i < leaflets; i++) {
    const t = 0.1 + (0.88 * i) / (leaflets - 1);
    const [x, y] = at(t);
    const [tx, ty] = tan(t);
    const len = 34 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)) ** 0.8 * spread + 3;
    const ang = ((62 - 34 * t) * Math.PI) / 180;
    for (const side of [-1, 1]) {
      const a = side * ang;
      const dx = tx * Math.cos(a) - ty * Math.sin(a);
      const dy = tx * Math.sin(a) + ty * Math.cos(a);
      const ex = x + dx * len, ey = y + dy * len + len * 0.22; // droop
      const mx = x + dx * len * 0.5, my = y + dy * len * 0.5 + len * 0.05;
      const nx = -dy * len * 0.075, ny = dx * len * 0.075;
      out.push(`M${x.toFixed(2)} ${y.toFixed(2)}Q${(mx + nx).toFixed(2)} ${(my + ny).toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}Q${(mx - nx).toFixed(2)} ${(my - ny).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}Z`);
    }
  }
  return out;
}
