import { MODEL_VARIATION } from './scale.mjs'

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
  return records.map(([id, label, fit, surface = 'land', vary]) => ({
    id, label, fit, surface, ...(vary && { vary }), group,
    file: folder + '/' + id + '.glb',
  }))
}

const kingdoms = (group, records) => fromFolder('polyfork-3kingdoms', group, records)
const web = (group, records) => fromFolder('sortie/nguon/web', group, records)
const weaponSet = records => fromFolder('polyfork-3kingdoms/Vu_khi_v2', 'weapons', records)

export const catalogEntries = [
  ...kingdoms('buildings', [
    ['rammed-earth-farmhouse-6432fc', 'Nhà đất nện', 'h'], // Nóc nhà một tầng theo mục 2.2.
    ['timber-tower-house-494243', 'Nhà gỗ nhiều tầng', 'h'], // Ước ba tầng gỗ theo nhịp cao mục 2.2.
    ['courtyard-residence-342ac2', 'Nhà sân trong', 'w'], // Ước nhà sân trong bốn gian, tham chiếu mô hình điền trang thời Hán của The Met.
    ['governor-s-audience-hall-a4d777', 'Công đường', 'w'], // Ước công đường năm gian theo nhịp cột mục 2.2.
    ['ancestral-shrine-de7ed2', 'Từ đường', 'h'], // Ước từ đường một tầng theo nóc nhà tiêu chuẩn.
    ['market-stall-9d0b29', 'Quầy chợ', 'w'], // Ước quầy chợ có mái một gian.
    ['market-drum-tower-f133f3', 'Lầu trống chợ', 'h'], // Ước lầu trống ba tầng gỗ theo mục 2.2.
    ['raised-granary-287b40', 'Kho thóc', 'w'], // Ước kho hai gian, tham chiếu mẫu kho đất nung thời Hán của The Met.
    ['smithy-c5a4be', 'Lò rèn', 'h'], // Ước lò rèn có mái một tầng.
    ['stable-57d8b1', 'Chuồng ngựa', 'w'], // Ước chuồng ngựa hai gian theo nhịp cột mục 2.2.
    ['wine-inn-a41b12', 'Quán rượu', 'h'], // Ước quán hai tầng theo nóc nhà mục 2.2.
    ['water-trip-hammer-mill-c301d5', 'Cối giã chạy bằng nước', 'h'], // Ước nhà xưởng một tầng, tham chiếu mô hình cối thời Đông Hán của The Met.
    ['windlass-well-ebc2fb', 'Giếng quay', 'h'], // Ước mái che giếng theo hiên cao 3 m.
    ['terraced-rice-paddy-tile-abc89a', 'Ruộng bậc thang', 'w'], // Một mảnh ruộng tương ứng một ô.
    ['packed-earth-street-tile-dc6251', 'Mặt đường đất nện', 'w'], // Một mảnh đường rộng bằng đường mặc định mục 2.2.
    ['stone-flagged-courtyard-tile-529c20', 'Sân lát đá', 'w'], // Một mảnh sân tương ứng một ô.
  ]),
  ...web('buildings', [
    ['cua-va-song-cua', 'Bộ cửa và song cửa cổ', 'h'], // Lấy chiều cao cửa đôi mục 2.2 cho cả bộ.
    ['lau-co', 'Lầu cổ Trung Hoa', 'h'], // Ước ba tầng gỗ theo mục 2.2.
    ['chua-trung-hoa', 'Chùa Trung Hoa', 'w'], // Ước chính điện chùa năm gian theo nhịp cột mục 2.2.
    ['cung-dien-nho', 'Cung điện nhỏ', 'd'], // Ước năm nhịp cột theo trục dài của cung điện nhỏ.
    ['thap-phat', 'Tháp Phật', 'h'], // Dùng giới hạn năm tầng gỗ mục 2.2 làm mốc cho tháp Phật.
    ['pho-co-trung-hoa', 'Cụm phố cổ Trung Hoa', 'h'], // Ước nóc dãy nhà phố hai tầng theo mục 2.2.
    ['fantasy02', 'Kiến trúc cổ phong 02', 'w'], // Ước mặt tiền năm gian theo nhịp cột, mẫu hư cấu.
    ['fantasy03', 'Kiến trúc cổ phong 03', 'h'], // Ước cao tương đương bốn tầng gỗ, mẫu hư cấu.
    ['fantasy06', 'Kiến trúc cổ phong 06', 'w'], // Ước quần thể ngang sáu gian, mẫu hư cấu.
  ]),
  ...kingdoms('defenses', [
    ['city-gate-77d012', 'Cổng thành', 'w'], // Chọn bốn gian trong khoảng 3–5 gian của thành lâu mục 2.2.
    ['city-wall-run-1f4c31', 'Đoạn tường thành', 'w'], // Đoạn dài theo X; suy từ tỷ lệ GLB và thân tường 10 m.
    ['wall-watchtower-721547', 'Vọng lâu', 'h'], // Ước vọng lâu ba tầng gỗ theo mục 2.2.
    ['wall-corner-tower-524c61', 'Tháp góc thành', 'h'], // Tổng chiều cao tường gạch và phần tháp phía trên theo mục 2.2.
    ['signal-beacon-tower-9c0d1a', 'Tháp hiệu', 'h'], // Ước theo tháp canh nhiều tầng thời Hán trong bộ sưu tập The Met.
    ['que-pillar-tower-40d7f3', 'Trụ khuyết', 'h'], // Ước theo trụ khuyết đá thời Đông Hán.
    ['camp-gate-2de13f', 'Cổng doanh trại', 'w'], // Ước mặt cổng gỗ doanh trại hai gian.
    ['stake-palisade-run-548617', 'Rào cọc doanh trại', 'w'], // Đoạn rào cọc gỗ dài một nhịp lưới.
    ['wattle-fence-run-703830', 'Hàng rào đan', 'w'], // Đoạn hàng rào đan dài một nhịp lưới.
    ['commander-s-tent-c8b8b5', 'Lều chỉ huy', 'w'], // Ước lều chỉ huy lớn rộng hai gian.
    ['soldiers-tent-4bd5b9', 'Lều binh lính', 'w'], // Ước lều vải lính một gian.
  ]),
  ...web('defenses', [['tuong-thanh-binh-dao', 'Tường thành Bình Dao', 'w']]), // Khớp mốc cao 8 m ở giữa khoảng 6–10 m trong hồ sơ UNESCO Bình Dao; GLB là một đoạn minh họa.
  // Giữ đơn vị mét của bản dựng citadel, gồm cả địa hình trong GLB.
  { id: 'thanh-tri-trung-hoa', label: 'Thành trì Trung Hoa', fit: 'h', surface: 'land',
    group: 'defenses', file: 'citadel/preview-assets/scene.js', embedded: 'citadel' },
  ...kingdoms('siege', [
    ['traction-trebuchet-1e5d18', 'Máy bắn đá kéo dây', 'h'], // Ở giữa khoảng cao 8–10 m mục 2.2.
    ['mounted-bed-crossbow-edb36f', 'Nỏ giường', 'd'], // Ước theo khung gỗ của nỏ giường nhiều người vận hành.
  ]),
  // Giữ chiều dài gốc 4,6 m của mẫu Sortie.
  { id: 'xe-pha-cong-sortie', label: 'Xe phá cổng · Sortie', fit: 'd', surface: 'land',
    group: 'siege', builtIn: true },
  ...web('siege', [['wooden-trebuchet-sortie', 'Máy bắn đá · Sortie', 'h']]), // Ở giữa khoảng cao 8–10 m mục 2.2.
  ...fromFolder('polyfork-3kingdoms/Vu_khi_v2', 'siege', [
    ['wooden_trebuchet', 'Máy bắn đá gỗ', 'h'], // Ở giữa khoảng cao 8–10 m mục 2.2.
    ['ballista', 'Nỏ công thành Ballista', 'w'], // Ước theo bề ngang nỏ công thành đặt trên giá.
    ['xyz_homework_ballista', 'Nỏ công thành · mẫu gỗ', 'w'], // Ước theo bề ngang nỏ công thành đặt trên giá.
    ['catapult_and_its_history_in_the_form_of_diagrams', 'Bộ sưu tập máy bắn đá', 'w'], // Ước cụm trưng bày đủ chỗ cho nhiều máy, theo đế máy mục 2.2.
  ]),
  ...kingdoms('weapons', [
    ['han-weapon-rack-b51a33', 'Giá vũ khí thời Hán', 'h'], // Ước giá đứng cao hơn đầu người một chút.
    ['ji-halberd-1257ef', 'Kích thời Hán', 'h'], // Trong khoảng chiều dài kích mục 2.2.
  ]),
  ...web('weapons', [
    ['dao-trang-tri', 'Đao cổ chạm khắc', 'd'], // Ước trục dài của đao trang trí theo đao một người cầm.
    ['kich-trung-hoa', 'Kích Trung Hoa', 'h'], // Trong khoảng chiều dài kích mục 2.2.
  ]),
  ...fromFolder('sortie/nguon/vu-khi-co-dai/can-go', 'weapons', [
    ['gia-vu-khi', 'Giá vũ khí cán gỗ', 'w'], // Ước giá gỗ thấp rộng khoảng một sải tay.
    ['giao', 'Giáo cán gỗ', 'h'], // Trong khoảng chiều dài giáo mục 2.2.
    ['kich-hai-luoi', 'Kích hai lưỡi', 'h'], // Trong khoảng chiều dài kích mục 2.2.
    ['dai-dao', 'Đại đao cán gỗ', 'h'], // Ước chiều dài đại đao cán gỗ hai tay.
    ['dao-luoi-cong', 'Đao lưỡi cong', 'h'], // Ước theo đao lưỡi cong một tay.
    ['chuy-dau-da-giac', 'Chùy đầu đa giác', 'h'], // Ước theo chùy cầm tay.
  ]),
  ...fromFolder('sortie/nguon/glb', 'weapons', [['vu-khi-tong-hop', 'Bộ vũ khí tổng hợp', 'd']]), // Ước kệ trưng bày vũ khí dài hơn một gian.
  ...weaponSet([
    ['10_bows_and_cross_bows', 'Bộ 10 mẫu cung nỏ', 'w'], // Ước không gian trưng bày theo 10 cung nỏ xếp hàng.
    ['bow_and_arrows', 'Cung và tên', 'd'], // Ước theo cung ngắn và bó tên đặt ngang.
    ['chinese_dao_from_song_dynasty_sword', 'Đao thời Tống', 'd'], // Ước theo đao thẳng một tay thời Tống.
    ['katana', 'Kiếm Katana', 'd'], // Ước tổng chiều dài kiếm dài Nhật Bản.
    ['kosue4554-sword-4474', 'Kiếm Espada', 'h'], // Ước theo kiếm thẳng một tay.
    ['lazarosv-bow-4525', 'Cung gỗ uốn', 'h'], // Ước theo cung gỗ dài dùng khi đứng.
    ['low-poly_arrow_v2.0', 'Mũi tên low-poly', 'd'], // Ước theo tên bắn cung dài.
    ['old_dadao', 'Đại đao cổ', 'w'], // Ước theo đại đao cán ngắn.
    ['pil_i_fjell', 'Tên cắm trong đá', 'h'], // Ước theo độ dài tên và phần đá nâng đỡ.
    ['pixellabs-tribal-spear-4969', 'Giáo trang trí', 'h'], // Lấy đầu dưới của khoảng chiều dài giáo mục 2.2.
    ['quiver_and_arrows', 'Ống tên có mũi tên', 'h'], // Ước theo chiều dài tên kèm ống.
    ['quiver_for_arrows', 'Ống đựng tên', 'h'], // Ước theo ống tên mang sau lưng.
    ['repeating_crossbow', 'Nỏ liên châu', 'h'], // Ước chiều dài thân nỏ liên châu đặt đứng.
    ['thai_bow_lowpoly__by_po0m', 'Cung Thái', 'h'], // Ước theo cung gỗ Đông Nam Á cầm tay.
    ['ultra_low_poly_well-worn_blade', 'Đao cũ low-poly', 'w'], // Ước theo đao một tay.
    ['war_crossbow', 'Nỏ chiến', 'w'], // Ước theo bề ngang cánh nỏ chiến.
    ['weapon_rack', 'Giá trưng bày vũ khí', 'h'], // Ước giá đứng cao hơn đầu người một chút.
  ]),
  ...fromFolder('polyfork-weapons', 'weapons', [
    ['hooked-blade-ea78f4', 'Đao móc', 'h'], // Ước theo đao móc một tay.
    ['toothed-blade-a270d3', 'Kiếm răng cưa', 'h'], // Ước theo kiếm bản một tay.
    ['weapon-rack-082d7f', 'Giá vũ khí mẫu A', 'h'], // Ước theo kệ đứng thấp ngang vai.
    ['weapon-rack-eb5fe6', 'Giá vũ khí mẫu B', 'h'], // Ước theo kệ đứng thấp ngang vai.
    ['weapon-rack-962f74', 'Giá vũ khí mẫu C', 'h'], // Ước theo kệ đứng thấp ngang vai.
    ['yumi-bow-and-quiver-e30b4a', 'Cung Yumi và ống tên', 'h'], // Ước theo cung dài yumi cỡ tiêu chuẩn.
    ['splitting-axe-in-a-afd1d5', 'Rìu bổ củi', 'w'], // Ước khung bao rìu bổ và thớt gỗ.
    ['yari-spear-e72c1f', 'Giáo Yari', 'w'], // Trong khoảng chiều dài giáo mục 2.2.
    ['bolas-0c9b40', 'Dây Bolas', 'h'], // Ước theo dây bolas khi treo.
    ['recurve-hunting-bow-2903c8', 'Cung săn cánh cong', 'h'], // Ước theo cung săn cánh cong cỡ ngắn.
    ['flail-be37b2', 'Chùy xích', 'h'], // Ước theo chùy xích khi duỗi.
    ['bow-9a225d', 'Cung gỗ', 'h'], // Ước theo cung gỗ cầm tay.
    ['sword-0e681b', 'Kiếm thẳng', 'h'], // Ước theo kiếm thẳng một tay.
    ['fist-weapon-5d3146', 'Găng chiến', 'h'], // Ước theo chiều dài găng ôm bàn tay.
    ['lost-adventurer-sword-29493c', 'Kiếm lữ khách', 'h'], // Ước theo kiếm thẳng mang cá nhân.
    ['crossbow-59750a', 'Nỏ gỗ', 'd'], // Ước theo chiều dài báng nỏ gỗ.
    ['hand-axe-cee9e7', 'Rìu tay', 'h'], // Ước theo rìu tay cán ngắn.
    ['hand-crossbow-77a4c7', 'Nỏ cầm tay', 'd'], // Ước theo nỏ nhỏ dùng một tay.
    ['arming-sword-401972', 'Kiếm một tay mẫu A', 'h'], // Ước theo kiếm một tay.
    ['arming-sword-ab8738', 'Kiếm một tay mẫu B', 'h'], // Ước theo kiếm một tay.
    ['spear-e9824e', 'Giáo dài', 'h'], // Trong khoảng chiều dài giáo mục 2.2.
    ['stiletto-dagger-a3d1eb', 'Dao găm mảnh', 'h'], // Ước theo dao găm mảnh có cán.
    ['sword-11907e', 'Kiếm bản rộng', 'h'], // Ước theo kiếm bản rộng.
    ['club-and-mace-34b88c', 'Gậy và chùy', 'h'], // Ước theo gậy và chùy một tay.
    ['katana-in-scabbard-4b6ffb', 'Katana trong vỏ', 'h'], // Ước theo kiếm katana kể cả vỏ.
    ['jewelled-dagger-38f556', 'Dao găm nạm đá', 'h'], // Ước theo dao găm có cán.
    ['axe-b545d6', 'Rìu lưỡi rộng', 'h'], // Ước theo rìu bản rộng cán vừa.
    ['string-bow-6ae03c', 'Cung dây', 'h'], // Ước theo cung dây cỡ ngắn.
    ['hoplite-shield-and-spear-99f18f', 'Khiên tròn và giáo', 'w'], // Tính theo chiều dài giáo mục 2.2.
  ]),
  ...kingdoms('vehicles', [
    ['army-supply-cart-8cc498', 'Xe tiếp tế', 'd'], // Mốc giữa khoảng chiều dài xe mục 2.2.
    ['ox-cart-c12bca', 'Xe bò', 'd'], // Mốc giữa khoảng chiều dài xe mục 2.2.
    ['official-s-horse-carriage-90d177', 'Xe ngựa quan', 'd'], // Mốc giữa khoảng chiều dài xe mục 2.2.
    ['barded-war-horse-6e921e', 'Chiến mã bọc giáp', 'h'], // Suy chiều cao tới đỉnh đầu từ chiều dài ngựa 2,4 m mục 2.2 và tỷ lệ GLB.
  ]),
  ...fromFolder('polyfork-vehicles', 'vehicles', [['two-horse-chariot-ef39c3', 'Chiến xa hai ngựa', 'd']]), // Ước chiều dài cả chiến xa và cặp ngựa theo mốc xe mục 2.2.
  ...web('vehicles', [['xe-ngua-conestoga', 'Xe ngựa mui vải', 'd']]), // Mốc giữa khoảng chiều dài xe mục 2.2.
  ...kingdoms('scenery', [
    ['bamboo-grove-clump-7c747d', 'Bụi tre', 'h', 'land', MODEL_VARIATION], // Mốc giữa khoảng cao của tre mục 2.2.
    ['weeping-willow-55e38c', 'Liễu rủ', 'h', 'land', MODEL_VARIATION], // Mốc giữa khoảng cao của liễu mục 2.2.
    ['chinese-scholar-tree-059fce', 'Cây hòe', 'h', 'land', MODEL_VARIATION], // Ước hòe trưởng thành tán rộng.
    ['jujube-tree-0e69dd', 'Cây táo tàu', 'h', 'land', MODEL_VARIATION], // Ước táo tàu vườn đã trưởng thành.
    ['lacquer-tree-6b8e43', 'Cây sơn', 'h', 'land', MODEL_VARIATION], // Ước theo cây sơn lấy nhựa cỡ vừa.
    ['mulberry-tree-032f4e', 'Cây dâu', 'h', 'land', MODEL_VARIATION], // Ước theo cây dâu trưởng thành trong vườn.
    ['orchard-peach-tree-d20545', 'Cây đào', 'h', 'land', MODEL_VARIATION], // Ước theo đào vườn được tỉa tán.
    ['twisted-pine-on-a-525dc7', 'Thông trên đá', 'h', 'land', MODEL_VARIATION], // Khoảng chiều cao thông mục 2.2, tính cả bệ đá.
    ['village-elm-310fe2', 'Cây du', 'h', 'land', MODEL_VARIATION], // Ước cây du trưởng thành tại làng.
    ['karst-limestone-peak-ee1b76', 'Núi đá vôi', 'h', 'either', MODEL_VARIATION], // Ước tháp karst thấp đứng riêng như các khối đá vôi ở Quế Lâm.
    ['clay-wine-jar-8eea26', 'Vò rượu đất nung', 'h'], // Chiều cao vò mục 2.2.
    ['bronze-lamp-stand-59b9d2', 'Chân đèn đồng', 'h'], // Ước theo chân đèn đồng đặt sàn, cao gần thắt lưng.
    ['bamboo-notice-board-f1e26d', 'Bảng cáo thị', 'h'], // Ước mái bảng cáo thị cao hơn đầu người.
    ['faction-banner-pole-39835b', 'Cột cờ', 'h'], // Ước chiều cao toàn cột treo cờ; bảng 2.2 chỉ cho chiều cao lá cờ.
    ['grain-sheaf-stack-808486', 'Bó lúa', 'h'], // Ước theo đống bó lúa gom tay.
    ['hemp-grain-sack-f91edc', 'Bao thóc', 'h'], // Ước theo bao hạt đặt đứng.
    ['leather-forge-bellows-7f6d42', 'Bễ lò rèn', 'h'], // Ước bễ lò rèn đặt trên khung thao tác ngang eo.
    ['silkworm-tray-rack-bf6067', 'Giá nong tằm', 'h'], // Ước giá nong tằm đủ thấp để thao tác tay.
    ['stone-guardian-beast-663ee9', 'Linh thú đá', 'h'], // Ước theo tượng thú đá đường thần đạo thời Hán, The Met.
    ['war-drum-on-a-5fdf9d', 'Trống trận', 'h'], // Ước khung đỡ trống trận đủ cao cho người đứng đánh.
    ['strategy-table-882a29', 'Bàn bản đồ', 'h'], // Ước bàn đứng làm việc cao gần ngang hông.
  ]),
  ...fromFolder('co-thanh/assets/trees', 'scenery', [
    ['cay-bo-01', 'Cây 01 · Cổ thụ cao', 'h', 'land', MODEL_VARIATION], // Ước cổ thụ trưởng thành, loài chưa định danh.
    ['cay-bo-02', 'Cây 02 · Tán hình tháp', 'h', 'land', MODEL_VARIATION], // Ước cây tán hình tháp trưởng thành, loài chưa định danh.
    ['cay-bo-03', 'Cây 03 · Thân phủ rêu', 'h', 'land', MODEL_VARIATION], // Ước cây rừng thân rêu, loài chưa định danh.
    ['cay-bo-04', 'Cây 04 · Tán hẹp', 'h', 'land', MODEL_VARIATION], // Ước cây tán hẹp cỡ trung, loài chưa định danh.
    ['cay-bo-05', 'Cây 05 · Óc chó', 'h', 'land', MODEL_VARIATION], // Ước theo cây óc chó trưởng thành.
    ['cay-bo-06', 'Cây 06 · Thân thẳng', 'h', 'land', MODEL_VARIATION], // Ước cây thân thẳng cỡ trung, loài chưa định danh.
    ['cay-bo-07', 'Cây 07 · Bần', 'h', 'land', MODEL_VARIATION], // Ước theo cây bần trưởng thành ven nước.
    ['cay-bo-08', 'Cây 08 · Sồi non', 'h', 'land', MODEL_VARIATION], // Ước theo cây sồi non.
    ['cay-da', 'Cây đa', 'h', 'land', MODEL_VARIATION], // Mốc giữa khoảng cao cây đa mục 2.2.
  ]).map(item => ({ ...item, keywords: 'cây bộ 9' })),
  // Keep the original ID available for models placed before the split.
  { ...web('scenery', [['cay-9-loai', 'Cụm cây gốc', 'h', 'land', MODEL_VARIATION]])[0], hidden: true }, // Dùng chiều cao cổ thụ của bộ tách để giữ bản lưu cụm gốc.
  ...kingdoms('harbor', [
    ['arched-stone-bridge-9474cf', 'Cầu đá vòm', 'w', 'either'], // Ước cầu nhiều nhịp theo ba nhịp 8 m trong khoảng 6–10 m mục 2.2.
    ['river-barge-9b9f3d', 'Thuyền chở hàng', 'd', 'water'], // Ước thuyền hàng nhỏ theo khoảng dài của thuyền nhẹ mục 2.2.
  ]),
  ...fromFolder('bach-dang/models', 'harbor', [
    ['lau-thuyen-nam-han', 'Lâu thuyền Nam Hán', 'd', 'water'], // Mốc giữa khoảng dài lâu thuyền mục 2.2.
    ['thuyen-nhe-dai-viet', 'Thuyền nhẹ Đại Việt', 'd', 'water'], // Mốc giữa khoảng dài thuyền nhẹ mục 2.2.
    ['chinese_junk_ship_a', 'Thuyền buồm mẫu A', 'd', 'water'], // Ước thuyền buồm lớn theo đầu dưới khoảng dài lâu thuyền mục 2.2.
    ['chinese_junk_ship_b', 'Thuyền buồm mẫu B', 'd', 'water'], // Ước thuyền buồm lớn theo đầu dưới khoảng dài lâu thuyền mục 2.2.
  ]),
]

