/* Geometry shared by the diagrams (server markup) and their players (client timelines). */

export type PcGeo = {
  view: string;
  producers: { x: number; y: number }[];
  consumers: { x: number; y: number }[];
  box: { w: number; h: number };
  slots: { x: number; y: number }[];
  sems: { x: number; label: string; id: string }[];
  semY: [number, number];
  bufferLabel: { x: number; y: number };
  wires: string;
};

export const PC_WIDE: PcGeo = {
  view: "0 20 640 190",
  producers: [
    { x: 16, y: 58 },
    { x: 16, y: 150 },
  ],
  consumers: [
    { x: 528, y: 58 },
    { x: 528, y: 150 },
  ],
  box: { w: 96, h: 44 },
  slots: [0, 1, 2, 3, 4].map((i) => ({ x: 196 + i * 52, y: 104 })),
  sems: [
    { x: 216, label: "EMPTY", id: "empty" },
    { x: 324, label: "FULL", id: "full" },
    { x: 432, label: "MUTEX", id: "mutex" },
  ],
  semY: [44, 72],
  bufferLabel: { x: 324, y: 172 },
  wires:
    "M112 80 H150 Q170 80 176 110 L190 126 M112 172 H150 Q170 172 176 142 L190 126 M454 126 L468 110 Q474 80 494 80 H528 M454 126 L468 142 Q474 172 494 172 H528",
};

export const PC_TALL: PcGeo = {
  view: "0 0 320 300",
  producers: [
    { x: 20, y: 8 },
    { x: 170, y: 8 },
  ],
  consumers: [
    { x: 20, y: 252 },
    { x: 170, y: 252 },
  ],
  box: { w: 130, h: 40 },
  slots: [0, 1, 2, 3, 4].map((i) => ({ x: 30 + i * 54, y: 150 })),
  sems: [
    { x: 70, label: "EMPTY", id: "empty" },
    { x: 160, label: "FULL", id: "full" },
    { x: 250, label: "MUTEX", id: "mutex" },
  ],
  semY: [84, 112],
  bufferLabel: { x: 160, y: 216 },
  wires: "M85 48 V70 M235 48 V70 M160 132 V146 M160 198 V204 M160 226 V240 Q160 246 120 246 H85 V252 M160 240 Q160 246 200 246 H235 V252",
};

export const RING = Array.from({ length: 6 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
  return { x: 320 + Math.cos(a) * 100, y: 136 + Math.sin(a) * 92 };
});

export type TNode = { id: string; label: string; x: number; y: number; parent?: string; type?: string };
export const TREE: TNode[] = [
  { id: "stmt", label: "assign", x: 320, y: 70, type: "int" },
  { id: "x", label: "x", x: 170, y: 140, parent: "stmt", type: "int" },
  { id: "plus", label: "+", x: 440, y: 140, parent: "stmt", type: "int" },
  { id: "a", label: "a", x: 360, y: 210, parent: "plus", type: "int" },
  { id: "times", label: "*", x: 520, y: 210, parent: "plus", type: "int" },
  { id: "b", label: "b", x: 470, y: 270, parent: "times", type: "int" },
  { id: "two", label: "2", x: 575, y: 270, parent: "times", type: "int" },
];
export const TOKENS = ["x", "=", "a", "+", "b", "*", "2", ";"];

