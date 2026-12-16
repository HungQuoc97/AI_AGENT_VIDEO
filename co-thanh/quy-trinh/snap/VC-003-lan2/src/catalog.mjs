export const categories = {
  buildings: 'Công trình',
  defenses: 'Thành lũy',
  siege: 'Công thành',
  weapons: 'Vũ khí',
  vehicles: 'Xe & ngựa',
  scenery: 'Cảnh quan',
  harbor: 'Bến nước',
}

function fromFolder(folder, group, records) {
  return records.map(([id, label, span, surface = 'land', height]) => ({
    id, label, span, surface, height, group,
    file: folder + '/' + id + '.glb',
  }))
}

const kingdoms = (group, records) => fromFolder('polyfork-3kingdoms', group, records)
const web = (group, records) => fromFolder('sortie/nguon/web', group, records)
const weaponSet = records => fromFolder('polyfork-3kingdoms/Vu_khi_v2', 'weapons', records)

export const catalog = [
  ...kingdoms('buildings', [
    ['rammed-earth-farmhouse-6432fc', 'Nhà đất nện', 2.3],
    ['timber-tower-house-494243', 'Nhà gỗ nhiều tầng', 2.4],
    ['courtyard-residence-342ac2', 'Nhà sân trong', 4.2],
    ['governor-s-audience-hall-a4d777', 'Công đường', 4.5],
    ['ancestral-shrine-de7ed2', 'Từ đường', 3.1],
    ['market-stall-9d0b29', 'Quầy chợ', 2.3],
    ['market-drum-tower-f133f3', 'Lầu trống chợ', 2.5],
    ['raised-granary-287b40', 'Kho thóc', 2.5],
    ['smithy-c5a4be', 'Lò rèn', 2.6],
    ['stable-57d8b1', 'Chuồng ngựa', 2.8],
    ['wine-inn-a41b12', 'Quán rượu', 3.3],
    ['water-trip-hammer-mill-c301d5', 'Cối giã chạy bằng nước', 3.4],
    ['windlass-well-ebc2fb', 'Giếng quay', 1.4],
    ['terraced-rice-paddy-tile-abc89a', 'Ruộng bậc thang', 2.9],
    ['packed-earth-street-tile-dc6251', 'Mặt đường đất nện', 1.7],
    ['stone-flagged-courtyard-tile-529c20', 'Sân lát đá', 1.7],
  ]),
  ...web('buildings', [
    ['cua-va-song-cua', 'Bộ cửa và song cửa cổ', 3.1],
    ['lau-co', 'Lầu cổ Trung Hoa', 3.3],
    ['chua-trung-hoa', 'Chùa Trung Hoa', 5.0],
    ['cung-dien-nho', 'Cung điện nhỏ', 5.0],
    ['thap-phat', 'Tháp Phật', 4.2, 'land', 7.2],
    ['pho-co-trung-hoa', 'Cụm phố cổ Trung Hoa', 6.3],
    ['fantasy02', 'Kiến trúc cổ phong 02', 4.6],
    ['fantasy03', 'Kiến trúc cổ phong 03', 4.6],
    ['fantasy06', 'Kiến trúc cổ phong 06', 4.6],
  ]),
  ...kingdoms('defenses', [
    ['city-gate-77d012', 'Cổng thành', 4.1],
    ['city-wall-run-1f4c31', 'Đoạn tường thành', 3.3],
    ['wall-watchtower-721547', 'Vọng lâu', 2.6],
    ['wall-corner-tower-524c61', 'Tháp góc thành', 2.9],
    ['signal-beacon-tower-9c0d1a', 'Tháp hiệu', 2.5],
    ['que-pillar-tower-40d7f3', 'Trụ khuyết', 2.4],
    ['camp-gate-2de13f', 'Cổng doanh trại', 3.6],
    ['stake-palisade-run-548617', 'Rào cọc doanh trại', 2.9],
    ['wattle-fence-run-703830', 'Hàng rào đan', 2.1],
    ['commander-s-tent-c8b8b5', 'Lều chỉ huy', 3.7],
    ['soldiers-tent-4bd5b9', 'Lều binh lính', 2.6],
  ]),
  ...web('defenses', [['tuong-thanh-binh-dao', 'Tường thành Bình Dao', 8.5]]),
  { id: 'thanh-tri-trung-hoa', label: 'Thành trì Trung Hoa', span: 11, surface: 'land',
    group: 'defenses', file: 'citadel/preview-assets/scene.js', embedded: 'citadel' },
  ...kingdoms('siege', [
    ['traction-trebuchet-1e5d18', 'Máy bắn đá kéo dây', 3.3],
    ['mounted-bed-crossbow-edb36f', 'Nỏ giường', 2.8],
  ]),
  { id: 'xe-pha-cong-sortie', label: 'Xe phá cổng · Sortie', span: 3.5, surface: 'land',
    group: 'siege', builtIn: true },
  ...web('siege', [['wooden-trebuchet-sortie', 'Máy bắn đá · Sortie', 3.3]]),
  ...fromFolder('polyfork-3kingdoms/Vu_khi_v2', 'siege', [
    ['wooden_trebuchet', 'Máy bắn đá gỗ', 3.7],
    ['ballista', 'Nỏ công thành Ballista', 3.1],
    ['xyz_homework_ballista', 'Nỏ công thành · mẫu gỗ', 3.1],
    ['catapult_and_its_history_in_the_form_of_diagrams', 'Bộ sưu tập máy bắn đá', 6.0],
  ]),
  ...kingdoms('weapons', [
    ['han-weapon-rack-b51a33', 'Giá vũ khí thời Hán', 1.5],
    ['ji-halberd-1257ef', 'Kích thời Hán', 1.3, 'land', 2.1],
  ]),
  ...web('weapons', [
    ['dao-trang-tri', 'Đao cổ chạm khắc', 1.35, 'land', 1.9],
    ['kich-trung-hoa', 'Kích Trung Hoa', 1.35, 'land', 2.1],
  ]),
  ...fromFolder('sortie/nguon/vu-khi-co-dai/can-go', 'weapons', [
    ['gia-vu-khi', 'Giá vũ khí cán gỗ', 1.65],
    ['giao', 'Giáo cán gỗ', 1.35, 'land', 2.1],
    ['kich-hai-luoi', 'Kích hai lưỡi', 1.35, 'land', 2.1],
    ['dai-dao', 'Đại đao cán gỗ', 1.45, 'land', 2.1],
    ['dao-luoi-cong', 'Đao lưỡi cong', 1.35, 'land', 1.85],
    ['chuy-dau-da-giac', 'Chùy đầu đa giác', 1.25],
  ]),
  ...fromFolder('sortie/nguon/glb', 'weapons', [['vu-khi-tong-hop', 'Bộ vũ khí tổng hợp', 3.2]]),
  ...weaponSet([
    ['10_bows_and_cross_bows', 'Bộ 10 mẫu cung nỏ', 3.9],
    ['bow_and_arrows', 'Cung và tên', 1.45],
    ['chinese_dao_from_song_dynasty_sword', 'Đao thời Tống', 1.35],
    ['katana', 'Kiếm Katana', 1.35],
    ['kosue4554-sword-4474', 'Kiếm Espada', 1.3],
    ['lazarosv-bow-4525', 'Cung gỗ uốn', 1.4],
    ['low-poly_arrow_v2.0', 'Mũi tên low-poly', 0.9],
    ['old_dadao', 'Đại đao cổ', 1.4],
    ['pil_i_fjell', 'Tên cắm trong đá', 1.05],
    ['pixellabs-tribal-spear-4969', 'Giáo trang trí', 1.45, 'land', 2.1],
    ['quiver_and_arrows', 'Ống tên có mũi tên', 0.95],
    ['quiver_for_arrows', 'Ống đựng tên', 0.95],
    ['repeating_crossbow', 'Nỏ liên châu', 1.4],
    ['thai_bow_lowpoly__by_po0m', 'Cung Thái', 1.4],
    ['ultra_low_poly_well-worn_blade', 'Đao cũ low-poly', 1.35],
    ['war_crossbow', 'Nỏ chiến', 1.55],
    ['weapon_rack', 'Giá trưng bày vũ khí', 1.8],
  ]),
  ...fromFolder('polyfork-weapons', 'weapons', [
    ['hooked-blade-ea78f4', 'Đao móc', 1.35], ['toothed-blade-a270d3', 'Kiếm răng cưa', 1.35],
    ['weapon-rack-082d7f', 'Giá vũ khí mẫu A', 1.7], ['weapon-rack-eb5fe6', 'Giá vũ khí mẫu B', 1.7],
    ['weapon-rack-962f74', 'Giá vũ khí mẫu C', 1.7], ['yumi-bow-and-quiver-e30b4a', 'Cung Yumi và ống tên', 1.4],
    ['splitting-axe-in-a-afd1d5', 'Rìu bổ củi', 1.15], ['yari-spear-e72c1f', 'Giáo Yari', 1.35, 'land', 2.0],
    ['bolas-0c9b40', 'Dây Bolas', 0.95], ['recurve-hunting-bow-2903c8', 'Cung săn cánh cong', 1.45],
    ['flail-be37b2', 'Chùy xích', 1.05], ['bow-9a225d', 'Cung gỗ', 1.35],
    ['sword-0e681b', 'Kiếm thẳng', 1.35], ['fist-weapon-5d3146', 'Găng chiến', 0.8],
    ['lost-adventurer-sword-29493c', 'Kiếm lữ khách', 1.35], ['crossbow-59750a', 'Nỏ gỗ', 1.45],
    ['hand-axe-cee9e7', 'Rìu tay', 1.0], ['hand-crossbow-77a4c7', 'Nỏ cầm tay', 1.15],
    ['arming-sword-401972', 'Kiếm một tay mẫu A', 1.35], ['arming-sword-ab8738', 'Kiếm một tay mẫu B', 1.35],
    ['spear-e9824e', 'Giáo dài', 1.35, 'land', 2.0], ['stiletto-dagger-a3d1eb', 'Dao găm mảnh', 0.9],
    ['sword-11907e', 'Kiếm bản rộng', 1.35], ['club-and-mace-34b88c', 'Gậy và chùy', 1.3],
    ['katana-in-scabbard-4b6ffb', 'Katana trong vỏ', 1.3], ['jewelled-dagger-38f556', 'Dao găm nạm đá', 0.9],
    ['axe-b545d6', 'Rìu lưỡi rộng', 1.15], ['string-bow-6ae03c', 'Cung dây', 1.4],
    ['hoplite-shield-and-spear-99f18f', 'Khiên tròn và giáo', 1.4, 'land', 2.0],
  ]),
  ...kingdoms('vehicles', [
    ['army-supply-cart-8cc498', 'Xe tiếp tế', 2.5],
    ['ox-cart-c12bca', 'Xe bò', 2.7],
    ['official-s-horse-carriage-90d177', 'Xe ngựa quan', 2.9],
    ['barded-war-horse-6e921e', 'Chiến mã bọc giáp', 2.0],
  ]),
  ...fromFolder('polyfork-vehicles', 'vehicles', [['two-horse-chariot-ef39c3', 'Chiến xa hai ngựa', 3.1]]),
  ...web('vehicles', [['xe-ngua-conestoga', 'Xe ngựa mui vải', 2.7]]),
  ...kingdoms('scenery', [
    ['bamboo-grove-clump-7c747d', 'Bụi tre', 2.1], ['weeping-willow-55e38c', 'Liễu rủ', 2.6],
    ['chinese-scholar-tree-059fce', 'Cây hòe', 2.7], ['jujube-tree-0e69dd', 'Cây táo tàu', 2.6],
    ['lacquer-tree-6b8e43', 'Cây sơn', 2.6], ['mulberry-tree-032f4e', 'Cây dâu', 2.6],
    ['orchard-peach-tree-d20545', 'Cây đào', 2.4], ['twisted-pine-on-a-525dc7', 'Thông trên đá', 2.5],
    ['village-elm-310fe2', 'Cây du', 2.6], ['karst-limestone-peak-ee1b76', 'Núi đá vôi', 5.4, 'either', 7],
    ['clay-wine-jar-8eea26', 'Vò rượu đất nung', 1.0], ['bronze-lamp-stand-59b9d2', 'Chân đèn đồng', 1.0],
    ['bamboo-notice-board-f1e26d', 'Bảng cáo thị', 1.4], ['faction-banner-pole-39835b', 'Cột cờ', 1.2, 'land', 3.1],
    ['grain-sheaf-stack-808486', 'Bó lúa', 1.2], ['hemp-grain-sack-f91edc', 'Bao thóc', 0.9],
    ['leather-forge-bellows-7f6d42', 'Bễ lò rèn', 1.2], ['silkworm-tray-rack-bf6067', 'Giá nong tằm', 1.5],
    ['stone-guardian-beast-663ee9', 'Linh thú đá', 1.45], ['war-drum-on-a-5fdf9d', 'Trống trận', 1.5],
    ['strategy-table-882a29', 'Bàn bản đồ', 1.6],
  ]),
  ...fromFolder('co-thanh/assets/trees', 'scenery', [
    ['cay-bo-01', 'Cây 01 · Cổ thụ cao', 3.3, 'land', 5.7],
    ['cay-bo-02', 'Cây 02 · Tán hình tháp', 2.8, 'land', 5.0],
    ['cay-bo-03', 'Cây 03 · Thân phủ rêu', 3.1, 'land', 4.8],
    ['cay-bo-04', 'Cây 04 · Tán hẹp', 1.9, 'land', 4.7],
    ['cay-bo-05', 'Cây 05 · Óc chó', 2.9, 'land', 4.0],
    ['cay-bo-06', 'Cây 06 · Thân thẳng', 2.4, 'land', 4.1],
    ['cay-bo-07', 'Cây 07 · Bần', 2.9, 'land', 3.8],
    ['cay-bo-08', 'Cây 08 · Sồi non', 1.5, 'land', 2.5],
    ['cay-da', 'Cây đa', 3.4],
  ]).map(item => ({ ...item, keywords: 'cây bộ 9' })),
  // Keep the original ID available for models placed before the split.
  { ...web('scenery', [['cay-9-loai', 'Cụm cây gốc', 4.2]])[0], hidden: true },
  ...kingdoms('harbor', [
    ['arched-stone-bridge-9474cf', 'Cầu đá vòm', 4.7, 'either'],
    ['river-barge-9b9f3d', 'Thuyền chở hàng', 3.3, 'water'],
  ]),
  ...fromFolder('bach-dang/models', 'harbor', [
    ['lau-thuyen-nam-han', 'Lâu thuyền Nam Hán', 5.5, 'water'],
    ['thuyen-nhe-dai-viet', 'Thuyền nhẹ Đại Việt', 3.4, 'water'],
    ['chinese_junk_ship_a', 'Thuyền buồm mẫu A', 4.3, 'water'],
    ['chinese_junk_ship_b', 'Thuyền buồm mẫu B', 4.3, 'water'],
  ]),
]

export const catalogById = new Map(catalog.map(item => [item.id, item]))
export const scales = [0.5, 0.75, 1, 1.25, 1.5]
export const defaultPlacement = { turn: 0, scale: 2 }
export function allowedSurface(item, level) {
  return item.surface === 'either' || (level ? item.surface === 'land' : item.surface === 'water')
}
