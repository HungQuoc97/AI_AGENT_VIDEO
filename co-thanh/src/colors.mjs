export const SLOTS = ['roof', 'wall', 'timber', 'base', 'trim']
export const DEFAULT_PRESET = 'ngoi-son'
export const PRESETS = {
  [DEFAULT_PRESET]: { name: 'Ngói son', roof: '#A4553F', wall: '#EDE3CC', timber: '#6E4630', base: '#9A9286', trim: '#C9473A' },
  'luu-ly-luc': { name: 'Lưu ly lục', roof: '#4F8A6A', wall: '#E4D6B8', timber: '#9C3A2A', base: '#A39C8E', trim: '#D8A645' },
  'hoang-cung': { name: 'Hoàng cung', roof: '#E6B94E', wall: '#8E2F25', timber: '#6B241B', base: '#D2CBBB', trim: '#3F6E8C' },
  'thanh-gach-xam': { name: 'Thành gạch xám', roof: '#55585E', wall: '#A29E96', timber: '#5E4232', base: '#7E7A73', trim: '#B23A2F' },
  'thanh-dat-nen': { name: 'Thành đất nện', roof: '#6A5240', wall: '#C29E70', timber: '#5A3D2A', base: '#8F7A60', trim: '#A8432F' },
  'hoai-co': { name: 'Hoài cổ', roof: '#7D6E66', wall: '#D8D0C2', timber: '#5B5048', base: '#8D877E', trim: '#9C7F5B' },
}

export const isPreset = id => typeof id === 'string' && Object.hasOwn(PRESETS, id)
export const isHexColor = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

export function effectiveColor(cellOrProp, slot) {
  const { colors, preset } = cellOrProp
  if (isHexColor(colors?.[slot])) return colors[slot]
  return PRESETS[isPreset(preset) ? preset : DEFAULT_PRESET][slot]
}

export function cleanColors(colors) {
  const entries = SLOTS.filter(slot => isHexColor(colors?.[slot])).map(slot => [slot, colors[slot].toLowerCase()])
  return entries.length ? Object.fromEntries(entries) : undefined
}
