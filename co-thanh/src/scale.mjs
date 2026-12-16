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
  baseHeight: BUILDING.column.plinthHeight, merlonDepth: 0.2, towerRise: FORTIFICATION.cornerTower.heightAboveWall[0],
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

const midpoint = ([min, max]) => (min + max) / 2

// Mốc tính bằng mét. Cặp [cạnh, số mét] cho phép suy cạnh fit từ một cạnh chuẩn khác.
export const MODEL_METRES = {
  'rammed-earth-farmhouse-6432fc': BUILDING.singleStory.ridgeHeight,
  'timber-tower-house-494243': 3 * BUILDING.timberTower.floorHeight,
  'courtyard-residence-342ac2': 4 * BUILDING.singleStory.bayWidth,
  'governor-s-audience-hall-a4d777': 5 * BUILDING.singleStory.bayWidth,
  'ancestral-shrine-de7ed2': BUILDING.singleStory.ridgeHeight,
  'market-stall-9d0b29': BUILDING.singleStory.bayWidth,
  'market-drum-tower-f133f3': 3 * BUILDING.timberTower.floorHeight,
  'raised-granary-287b40': 2 * BUILDING.singleStory.bayWidth,
  'smithy-c5a4be': BUILDING.singleStory.ridgeHeight,
  'stable-57d8b1': 2 * BUILDING.singleStory.bayWidth,
  'wine-inn-a41b12': BUILDING.twoStory.ridgeHeight,
  'water-trip-hammer-mill-c301d5': BUILDING.singleStory.ridgeHeight,
  'windlass-well-ebc2fb': BUILDING.singleStory.porchHeight,
  'terraced-rice-paddy-tile-abc89a': CELL,
  'packed-earth-street-tile-dc6251': ROAD.width,
  'stone-flagged-courtyard-tile-529c20': CELL,
  'cua-va-song-cua': BUILDING.doubleDoor.height,
  'lau-co': 3 * BUILDING.timberTower.floorHeight,
  'chua-trung-hoa': 5 * BUILDING.singleStory.bayWidth,
  'cung-dien-nho': 5 * BUILDING.singleStory.bayWidth,
  'thap-phat': BUILDING.timberTower.maxFloors * BUILDING.timberTower.floorHeight,
  'pho-co-trung-hoa': BUILDING.twoStory.ridgeHeight,
  'fantasy02': 5 * BUILDING.singleStory.bayWidth,
  'fantasy03': 4 * BUILDING.timberTower.floorHeight,
  'fantasy06': 6 * BUILDING.singleStory.bayWidth,
  'city-gate-77d012': 4 * BUILDING.singleStory.bayWidth,
  'city-wall-run-1f4c31': ['h', FORTIFICATION.brickWall.height],
  'wall-watchtower-721547': 3 * BUILDING.timberTower.floorHeight,
  'wall-corner-tower-524c61': FORTIFICATION.brickWall.height + FORTIFICATION.cornerTower.heightAboveWall[1],
  'signal-beacon-tower-9c0d1a': 12,
  'que-pillar-tower-40d7f3': 6,
  'camp-gate-2de13f': 2 * BUILDING.singleStory.bayWidth,
  'stake-palisade-run-548617': CELL,
  'wattle-fence-run-703830': CELL,
  'commander-s-tent-c8b8b5': 8,
  'soldiers-tent-4bd5b9': 4,
  'tuong-thanh-binh-dao': ['h', 8],
  'traction-trebuchet-1e5d18': midpoint(TREBUCHET.height),
  'mounted-bed-crossbow-edb36f': 5,
  'wooden-trebuchet-sortie': midpoint(TREBUCHET.height),
  'wooden_trebuchet': midpoint(TREBUCHET.height),
  'ballista': 4,
  'xyz_homework_ballista': 4,
  'catapult_and_its_history_in_the_form_of_diagrams': 18,
  'han-weapon-rack-b51a33': 2,
  'ji-halberd-1257ef': 2.8,
  'dao-trang-tri': 1.2,
  'kich-trung-hoa': 2.8,
  'gia-vu-khi': 1.25,
  'giao': midpoint(POLEARM_LENGTH),
  'kich-hai-luoi': 2.8,
  'dai-dao': 2,
  'dao-luoi-cong': 1.2,
  'chuy-dau-da-giac': 0.8,
  'vu-khi-tong-hop': 6,
  '10_bows_and_cross_bows': 8,
  'bow_and_arrows': 1.2,
  'chinese_dao_from_song_dynasty_sword': 0.95,
  'katana': 1.05,
  'kosue4554-sword-4474': 1,
  'lazarosv-bow-4525': 1.5,
  'low-poly_arrow_v2.0': 0.8,
  'old_dadao': 1.1,
  'pil_i_fjell': 0.8,
  'pixellabs-tribal-spear-4969': POLEARM_LENGTH[0],
  'quiver_and_arrows': 0.85,
  'quiver_for_arrows': 0.65,
  'repeating_crossbow': 0.75,
  'thai_bow_lowpoly__by_po0m': 1.5,
  'ultra_low_poly_well-worn_blade': 0.95,
  'war_crossbow': 1.15,
  'weapon_rack': 2,
  'hooked-blade-ea78f4': 1,
  'toothed-blade-a270d3': 1,
  'weapon-rack-082d7f': 1.5,
  'weapon-rack-eb5fe6': 1.5,
  'weapon-rack-962f74': 1.5,
  'yumi-bow-and-quiver-e30b4a': 2.2,
  'splitting-axe-in-a-afd1d5': 1.2,
  'yari-spear-e72c1f': 2.6,
  'bolas-0c9b40': 0.8,
  'recurve-hunting-bow-2903c8': 1.3,
  'flail-be37b2': 1,
  'bow-9a225d': 1.35,
  'sword-0e681b': 0.9,
  'fist-weapon-5d3146': 0.2,
  'lost-adventurer-sword-29493c': 1.1,
  'crossbow-59750a': 0.9,
  'hand-axe-cee9e7': 0.55,
  'hand-crossbow-77a4c7': 0.4,
  'arming-sword-401972': 1,
  'arming-sword-ab8738': 1,
  'spear-e9824e': midpoint(POLEARM_LENGTH),
  'stiletto-dagger-a3d1eb': 0.4,
  'sword-11907e': 1,
  'club-and-mace-34b88c': 0.75,
  'katana-in-scabbard-4b6ffb': 1.05,
  'jewelled-dagger-38f556': 0.35,
  'axe-b545d6': 0.75,
  'string-bow-6ae03c': 1.2,
  'hoplite-shield-and-spear-99f18f': 2.8,
  'army-supply-cart-8cc498': midpoint(CART.length),
  'ox-cart-c12bca': midpoint(CART.length),
  'official-s-horse-carriage-90d177': midpoint(CART.length),
  'barded-war-horse-6e921e': ['d', HORSE.length],
  'two-horse-chariot-ef39c3': midpoint(CART.length),
  'xe-ngua-conestoga': midpoint(CART.length),
  'bamboo-grove-clump-7c747d': midpoint(TREE_HEIGHTS.bamboo),
  'weeping-willow-55e38c': midpoint(TREE_HEIGHTS.willow),
  'chinese-scholar-tree-059fce': 13,
  'jujube-tree-0e69dd': 6,
  'lacquer-tree-6b8e43': 8,
  'mulberry-tree-032f4e': 7,
  'orchard-peach-tree-d20545': 4,
  'twisted-pine-on-a-525dc7': midpoint(TREE_HEIGHTS.pine),
  'village-elm-310fe2': 15,
  'karst-limestone-peak-ee1b76': 40,
  'clay-wine-jar-8eea26': DECOR_HEIGHTS.vase,
  'bronze-lamp-stand-59b9d2': 1.2,
  'bamboo-notice-board-f1e26d': 2.2,
  'faction-banner-pole-39835b': 4,
  'grain-sheaf-stack-808486': 1.5,
  'hemp-grain-sack-f91edc': 0.8,
  'leather-forge-bellows-7f6d42': 1.2,
  'silkworm-tray-rack-bf6067': 1.8,
  'stone-guardian-beast-663ee9': 2,
  'war-drum-on-a-5fdf9d': 2.4,
  'strategy-table-882a29': 0.8,
  'cay-bo-01': 21,
  'cay-bo-02': 18,
  'cay-bo-03': 14,
  'cay-bo-04': 11,
  'cay-bo-05': 14,
  'cay-bo-06': 12,
  'cay-bo-07': 9,
  'cay-bo-08': 3,
  'cay-da': midpoint(TREE_HEIGHTS.banyan),
  'cay-9-loai': 21,
  'arched-stone-bridge-9474cf': 3 * midpoint(STONE_BRIDGE.span),
  'river-barge-9b9f3d': midpoint(BOAT_LENGTHS.light),
  'lau-thuyen-nam-han': midpoint(BOAT_LENGTHS.tower),
  'thuyen-nhe-dai-viet': midpoint(BOAT_LENGTHS.light),
  'chinese_junk_ship_a': BOAT_LENGTHS.tower[0],
  'chinese_junk_ship_b': BOAT_LENGTHS.tower[0],
}
// Hai bản dựng đã dùng mét ở nguồn.
export const MODEL_SOURCE_SCALE = { 'thanh-tri-trung-hoa': 1, 'xe-pha-cong-sortie': 1 }
export const MODEL_VARIATION = 0.2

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
  seabed: -0.65, meshStep: CELL / 4, contourRadius: CELL * 1.5, edgeJitter: CELL * 0.08,
  slopeLength: CELL * 2, maxSlopeGrade: 0.78,
  brushRadii: Object.freeze([CELL, CELL * 2, CELL * 4]), defaultBrushRadius: CELL * 2,
  highlightLift: 0.065, foundationInset: 0.015, foundationOverlap: 0.025,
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
export const PROP_ANCHOR = { landLift: 0.008, waterSink: 0.05 }

// Kích thước gốc của mẫu xe trong kho, trước khi áp tỉ lệ của catalog.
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
    modelEaveY: 2.8, modelBaseY: 0.32, inset: 0.13, windowMaxY: 1.7, frame: [0.24, 0.29, 0.08],
    window: [0.15, 0.19, 0.04], windowOffset: 0.045, chimneyY: 0.14,
    chimney: [0.17, 0.32, 0.16], jarWidth: 0.23,
    vineSpread: 0.17, vineStart: 0.08, vineStep: 0.075, leaf: [0.085, 0.067, 0.045],
  },
  watchtower: { modelEaveY: 3.2, modelBaseY: 0.55 },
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
