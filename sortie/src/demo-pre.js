// chạy TRƯỚC world.js (import đầu tiên của demo.js): D1 cần một lỗ châu mai riêng để đá phá vỡ, nên bỏ khối đó khỏi tường chung.
// Trang trận chính không nạp tệp này -> tường không đổi.
const q = new URLSearchParams(location.hash.slice(1)), d = +(q.get('demo') ?? 1);
if (d === 1) { const MX = -96 + 2.56 * 11.5, MZ = -72 - 0.35; globalThis.__MERLON_SKIP = (x, z, y) => Math.abs(x - MX) < 0.05 && Math.abs(z - MZ) < 0.05 && Math.abs(y - 6) < 0.01; }
