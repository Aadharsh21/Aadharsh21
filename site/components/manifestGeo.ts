/**
 * WhoKnows graph geometry. Two layouts of the same four agents: wide for tablets and up,
 * tall for phones, so the labels stay at reading size. The timeline reads positions from the
 * drawn circles, so these numbers live only here.
 */
export type WkNode = { id: string; label: string; x: number; y: number; on: boolean; lx: number; ly: number; anchor: "start" | "middle" | "end" };
export type WkGeo = {
  w: number;
  h: number;
  nodes: WkNode[];
  answer: { x: number; y: number; anchor: "start" | "middle" | "end" };
  notMine: { x: number; y: number; anchor: "start" | "middle" | "end" };
  knows: { x: number; y: number; anchor: "start" | "middle" | "end" };
};

export const WK_WIDE: WkGeo = {
  w: 480,
  h: 250,
  nodes: [
    { id: "you", label: "Your agent", x: 120, y: 125, on: true, lx: 94, ly: 130, anchor: "end" },
    { id: "design", label: "Design agent", x: 240, y: 52, on: false, lx: 240, ly: 26, anchor: "middle" },
    { id: "backend", label: "Back end agent", x: 240, y: 198, on: false, lx: 240, ly: 236, anchor: "middle" },
    { id: "infra", label: "Infra agent", x: 360, y: 125, on: true, lx: 386, ly: 130, anchor: "start" },
  ],
  answer: { x: 240, y: 115, anchor: "middle" },
  notMine: { x: 266, y: 57, anchor: "start" },
  knows: { x: 360, y: 97, anchor: "middle" },
};

export const WK_TALL: WkGeo = {
  w: 320,
  h: 350,
  nodes: [
    { id: "you", label: "Your agent", x: 160, y: 46, on: true, lx: 160, ly: 18, anchor: "middle" },
    { id: "design", label: "Design agent", x: 66, y: 176, on: false, lx: 66, ly: 214, anchor: "middle" },
    { id: "backend", label: "Back end agent", x: 254, y: 176, on: false, lx: 254, ly: 214, anchor: "middle" },
    { id: "infra", label: "Infra agent", x: 160, y: 300, on: true, lx: 160, ly: 338, anchor: "middle" },
  ],
  answer: { x: 168, y: 150, anchor: "start" },
  notMine: { x: 66, y: 236, anchor: "middle" },
  knows: { x: 186, y: 305, anchor: "start" },
};
