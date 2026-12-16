export const CELL = 4
export const GRID_W = 80
export const GRID_D = 72
export const MAP_WIDTH = GRID_W * CELL
export const MAP_DEPTH = GRID_D * CELL
export const LEVEL_HEIGHTS = Object.freeze([0, 1.2, 4.2, 7.2])
// Hạ mặt nước một chút để tách mặt nước hiển thị khỏi mốc cao độ 0.
export const WATER_LEVEL = -0.15

// Kích thước chuẩn theo mục 2.2, tính bằng mét trừ số gian, số tầng và tỉ lệ.
export const FORTIFICATION = {
  brickWall: { height: 10, baseDepth: 12, topDepth: 8 },
  rammedEarthWall: { height: 8, baseDepth: 14, topDepth: 6 },
  outerParapet: { height: 1.9, merlonWidth: 1.5, gap: 0.6, loopholeWidth: 0.2, loopholeHeight: 0.4 },
  innerParapet: { height: 1 },
  bastion: { projection: 10, width: 12, spacing: [60, 80] },
  cornerTower: { width: 14, depth: 14, heightAboveWall: [8, 10] },
  gateArch: { width: 5, height: 6.5 }, // Chiều sâu bằng chiều dày tường tại cổng.
  gatehouse: { baysWide: [3, 5], baysDeep: 2, floors: 2, heightAboveWall: 12 },
  barbican: { width: 30, depth: 25 }, // Chiều cao theo loại tường chính.
  moat: { width: 20, depth: 3, setback: 10 },
  moatBridge: { width: 6 },
  ramp: { width: 4, maxGrade: 1 / 4 },
}

export const BUILDING = {
  singleStory: { bayWidth: CELL, depth: [6, 8], porchHeight: 3, ridgeHeight: 5.5 },
  twoStory: { floorHeight: 3.2, ridgeHeight: 8.5 },
  threeStory: { ridgeHeight: 11.5 },
  timberTower: { floorHeight: 3.5, maxFloors: 5 },
  singleDoor: { width: 1, height: 2.1 },
  doubleDoor: { width: 1.8, height: 2.4 },
  smallWindow: { width: 0.9, height: 1 },
  largeWindow: { width: 1.2, height: 1.2 },
  windowSillHeight: 0.9,
  doorFrameThickness: 0.10,
  windowBarSection: 0.03,
  wallThickness: 0.4,
  roof: { overhang: [0.8, 1.2], cornerRise: [0.4, 0.8], upperScale: 0.85 },
  column: { diameter: 0.4, plinthHeight: 0.5, spacing: CELL },
  beam: { width: 0.3, height: 0.3 },
  stairs: { riser: 0.16, tread: 0.30, railingHeight: 1.05 },
}

const RIDGE_HEIGHTS = [BUILDING.singleStory.ridgeHeight, BUILDING.twoStory.ridgeHeight, BUILDING.threeStory.ridgeHeight]

// TẠM VC-003 — Kích thước hiển thị của nhà kéo lưới và tháp dựng sẵn.
export function houseDimensions(columns, rows, floors = 1) {
  return { width: columns * CELL, depth: rows * CELL, height: RIDGE_HEIGHTS[floors - 1] }
}

// TẠM VC-003 — Thân tường và tháp góc vẫn nằm trong ô hiện có.
export const TEMP_WALL = {
  height: FORTIFICATION.brickWall.height, thickness: CELL,
  merlonDepth: 0.2, towerRise: FORTIFICATION.cornerTower.heightAboveWall[0],
}

export const ROAD = { footpathWidth: 2, width: CELL, mainWidth: 6, paverSize: [0.3, 0.6], curbWidth: 0.2, rise: 0.08 }
export const STONE_BRIDGE = { deckWidth: 5, span: [6, 10], riseAboveWater: [3, 4] }
export const DECOR_HEIGHTS = { lantern: 0.6, jar: 0.8, vase: 0.55, barrel: 0.65, planter: 0.45, flag: 1.5 }
export const HUMAN_HEIGHT = 1.7
export const HORSE = { withersHeight: 1.55, length: 2.4 }
export const CART = { length: [4, 5], width: 1.8 }
export const TREBUCHET = { height: [8, 10], baseWidth: 5, baseDepth: 4 }
export const TREE_HEIGHTS = { willow: [8, 12], bamboo: [6, 10], banyan: [15, 20], pine: [10, 15] }
export const BOAT_LENGTHS = { light: [12, 15], tower: [30, 40] }
export const POLEARM_LENGTH = [2.4, 3.0]

export const CAMERA = {
  near: 0.1, far: 2000, minDistance: 3, maxDistance: 600, defaultDistance: 265, defaultTargetOffset: 48,
  fov: 46, azimuth: 0.48, pitch: 0.74, minPitch: 0.12, maxPitch: 1.45,
  walkEyeHeight: 1.6, orbitRateX: 0.007, orbitRateY: 0.006, panRate: 1,
  wheelIn: 0.90, wheelOut: 1.11,
}
export const FOG = { near: 250, far: 900, overviewClearance: 170 }
export const SHADOW = {
  mapSize: 2048, minHalfExtent: 12, maxHalfExtent: 112, zoomFactor: 0.56,
  lightDistance: 180, near: 0.5, far: 380, normalBias: 0.022,
}
export const SCATTER_LIMITS = { grass: 4800, rocks: 320 }

export const TERRAIN = {
  seabed: -0.65, cornerJitter: CELL * 0.12, cliffJitter: CELL * 0.06,
  highlightLift: 0.065,
}
export const WATER = {
  extent: 2 * (CAMERA.far + CAMERA.maxDistance + Math.max(MAP_WIDTH, MAP_DEPTH)),
  shoreSampleDistance: 2.6, waveLengthFactor: 0.43, hazeStart: 180, hazeEnd: 500,
}
export const BACKGROUND_PEAKS = [
  [-280, -250, 84], [-335, -190, 72], [-185, -320, 60], [235, -337, 102],
  [295, -265, 84], [350, -140, 54], [-240, 225, 54], [265, 195, 48],
]
export const PEAK_BASE_HEIGHT = -4
export const PROP_ANCHOR = { landLift: 0.008, waterSink: 0.05, minFallbackHeight: 1.5, minModelExtent: 0.001 }

// Kích thước gốc của mẫu xe trong kho, trước khi áp span của catalog.
export const WAGON_MODEL = {
  wheel: [0.35, 0.35, 0.16],
  wheelX: 0.9, wheelY: 0.35, axles: [-1.31, 1.59],
  sideRail: { x: 0.78, y: 0.69, z: 0.14, size: [0.17, 0.20, 4] },
  roof: { x: 0.54, y: 1.89, z: 0.15, size: [1.15, 0.13, 3.8] },
  upright: { x: 0.78, y: 1.21, size: [0.13, 1.35, 0.15] },
  spoke: { y: 0.35, size: [0.19, 0.53, 0.065] },
  beam: { y: 1.16, z: -0.2, size: [0.24, 0.26, 4.08] },
  tip: { y: 1.16, z: -2.30, size: [0.31, 0.31, 0.32] },
}

// TẠM VC-003 — Các số dưới đây đo trong hệ ô 1.7 của mẫu cũ.
export const LEGACY_CELL = 1.7
export const LEGACY = {
  house: {
    modelEaveY: 2.8, inset: 0.13, windowMaxY: 1.7, frame: [0.24, 0.29, 0.08],
    window: [0.15, 0.19, 0.04], windowOffset: 0.045, chimneyY: 0.14,
    chimney: [0.17, 0.32, 0.16], jarWidth: 0.23,
    vineSpread: 0.17, vineStart: 0.08, vineStep: 0.075, leaf: [0.085, 0.067, 0.045],
  },
  drum: {
    topRadius: 0.48, baseRadius: 0.54,
    ledgeInset: 0.07, ledgeHeight: 0.15, crenelRadius: 0.43, crenelY: 0.065, crenel: [0.19, 0.2, 0.15],
  },
  flowers: { spread: 0.3, minHeight: 0.10, heightRange: 0.12, step: 0.05, stem: 0.035, blossom: [0.10, 0.05, 0.10] },
  lantern: { post: [0.06, 0.46, 0.06], lightY: 0.48, light: [0.17, 0.18, 0.17], roofY: 0.625, roof: [0.21, 0.14] },
  stairs: { start: 0.41, step: 0.145, tread: 0.16, width: 0.8 },
  path: { width: 0.77, lift: 0.024, centerHeight: 0.054, armStart: 0.57, armLength: 0.6, armHeight: 0.06,
    paverOffset: 0.26, paverY: 0.055, paver: [0.12, 0.02, 0.24] },
  bridge: { width: 1.85, maxHeight: 2.1, bankInset: 0.26,
    pierY: 0.31, pierWidth: 0.76, pierHeight: 0.19, postY: 0.18, postOffset: 0.33, post: [0.11, 0.62, 0.11] },
  tree: { minWidth: 1, widthRange: 0.7 },
  decor: { towerLantern: 0.55, lanternX: 0.25, flowers: [[-0.32, 0.11], [-0.04, 0.26]], jar: [0.14, -0.35, 0.38] },
  rock: { shift: 0.87, minSize: 0.13, sizeRange: 0.22, edgeOffset: 0.92, lift: 0.14 },
  grass: { spread: 1.45, vertices: [
    -0.045, 0, 0, 0.016, 0.22, 0, 0.046, 0, 0,
    -0.013, 0, -0.045, -0.022, 0.16, 0.035, 0.016, 0, 0.043,
  ] },
}
