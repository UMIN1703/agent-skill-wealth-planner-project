import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateAssetDraft, isDuplicate, draftToDisplayAsset, ASSET_TYPE_LABELS, type AssetDraft } from './asset.ts';

const valid: AssetDraft = {
  name: 'PTT', type: 'th_stock', quantity: 100, costPrice: 34.25, currentPrice: null,
  category: '', taxBucket: '', brokerChannel: 'SCBS', note: '',
};

// F001 AC-01 (traces TC-F001-001)
test('TC-F001-001: กรอกครบ (รวม broker channel) → ผ่าน', () => {
  assert.deepEqual(validateAssetDraft(valid), { ok: true });
});

// F001 AC-E01 (traces TC-F001-E01)
test('TC-F001-E01: เว้นจำนวน → error + firstField=quantity (เพื่อ focus), ไม่บันทึก', () => {
  const r = validateAssetDraft({ ...valid, quantity: null });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.equal(r.firstField, 'quantity');
    assert.ok(r.errors.some((e) => e.field === 'quantity'));
  }
});

// F001 AC-E02 (traces TC-F001-E02)
test('TC-F001-E02: จำนวนติดลบ → ปฏิเสธ', () => {
  const r = validateAssetDraft({ ...valid, quantity: -5 });
  assert.equal(r.ok, false);
  if (!r.ok) assert.ok(r.errors.some((e) => e.field === 'quantity'));
});

// SRS §4.2: cost_price >= 0 (0 อนุญาต, ติดลบไม่อนุญาต) — สอดคล้อง F004 cost=0 guard
test('cost = 0 อนุญาต · cost ติดลบ ปฏิเสธ', () => {
  assert.equal(validateAssetDraft({ ...valid, costPrice: 0 }).ok, true);
  assert.equal(validateAssetDraft({ ...valid, costPrice: -1 }).ok, false);
});

// F001 AC-E04 (traces TC-F001-E04)
test('TC-F001-E04: ไม่เลือก broker channel → ปฏิเสธ (บังคับ)', () => {
  const r = validateAssetDraft({ ...valid, brokerChannel: '' });
  assert.equal(r.ok, false);
  if (!r.ok) assert.ok(r.errors.some((e) => e.field === 'brokerChannel'));
});

test('firstField = ช่องแรกที่ผิดตามลำดับ (name ก่อน)', () => {
  const r = validateAssetDraft({ name: '', type: '', quantity: null, costPrice: null, currentPrice: null, category: '', taxBucket: '', brokerChannel: '', note: '' });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.firstField, 'name');
});

// F001 AC-E03 (traces TC-F001-E03)
test('TC-F001-E03: ชื่อ+broker เดียวกัน → ซ้ำ (คนละ broker ไม่ซ้ำ · ไม่สนตัวพิมพ์/ช่องว่าง)', () => {
  const existing = [{ name: 'PTT', brokerChannel: 'SCBS' }];
  assert.equal(isDuplicate({ name: 'PTT', brokerChannel: 'SCBS' }, existing), true);
  assert.equal(isDuplicate({ name: 'PTT', brokerChannel: 'KBank' }, existing), false);
  assert.equal(isDuplicate({ name: 'ptt ', brokerChannel: ' scbs' }, existing), true);
});

// F001 AC-01: ร่างที่ผ่าน validation → รายการในพอร์ต (หน้า Add asset ต่อ portfolio จริง)
test('TC-F001-001b: draft → DisplayAsset (manual · ยังไม่มีราคาตลาด · FX=1 · trim ชื่อ/broker)', () => {
  const a = draftToDisplayAsset({ ...valid, name: ' PTT ', brokerChannel: ' SCBS ' });
  assert.equal(a.name, 'PTT');
  assert.equal(a.brokerChannel, 'SCBS');
  assert.equal(a.type, ASSET_TYPE_LABELS.th_stock); // จัดกลุ่ม allocation ได้ (F002)
  assert.equal(a.marketPrice, null);                // ไม่กรอกราคาปัจจุบัน → null (portfolio ใช้ต้นทุนแทน)
  assert.equal(a.fxToThb, 1);
  assert.equal(a.source, 'manual');
  assert.equal(a.updatedMin, 0);
});

// Phase 1 — กรอกราคาปัจจุบัน → marketPrice ใช้ค่านั้น (ปลดล็อก P&L จริง) · validate ราคาปัจจุบันติดลบ · note ติดไป
test('currentPrice → marketPrice + note carried · ราคาปัจจุบันติดลบถูกปฏิเสธ', () => {
  const a = draftToDisplayAsset({ ...valid, currentPrice: 40.5, note: '  รอบ Q1  ' });
  assert.equal(a.marketPrice, 40.5);
  assert.equal(a.note, 'รอบ Q1'); // trim
  assert.equal(validateAssetDraft({ ...valid, currentPrice: -1 }).ok, false);
  assert.equal(validateAssetDraft({ ...valid, currentPrice: 0 }).ok, true); // 0 อนุญาต
});

// Phase 2 — หมวด/สิทธิลดหย่อน auto จากประเภท (override ได้)
test('เฟส2: category/taxBucket auto ตามประเภท + override', () => {
  const ssf = draftToDisplayAsset({ ...valid, type: 'fund_ssf', name: 'SSF' });
  assert.equal(ssf.category, 'หุ้นต่างประเทศ'); // 9 หมวด: กองทุนรวม→ต่างประเทศ
  assert.equal(ssf.taxBucket, 'SSF');
  const btc = draftToDisplayAsset({ ...valid, type: 'crypto', name: 'BTC' });
  assert.equal(btc.category, 'คริปโต');
  assert.equal(btc.taxBucket, ''); // ไม่มีสิทธิลดหย่อน
  const ov = draftToDisplayAsset({ ...valid, category: 'cash', taxBucket: 'rmf' });
  assert.equal(ov.category, 'เงินสด');
  assert.equal(ov.taxBucket, 'RMF');
});

test('draftToDisplayAsset ปฏิเสธร่างที่ยังไม่ผ่าน validation (กันข้าม validate)', () => {
  assert.throws(() => draftToDisplayAsset({ ...valid, quantity: null }));
  assert.throws(() => draftToDisplayAsset({ ...valid, type: '' }));
});

// Regression guard (CR-WPN-020) — /api/slips/confirm สร้าง AssetDraft จากสลิปแล้วเรียก validateAssetDraft
// SlipReview จึง "ต้อง" บังคับ name + type + quantity ให้ตรง (เคย drift: UI บอก optional แต่ server บังคับ → 422)
test('slip→portfolio draft: ขาด name/type/quantity ต้องถูกปฏิเสธ (UI ต้อง mirror เงื่อนไขนี้)', () => {
  // จำลองสิ่งที่ confirm สร้างเมื่อผู้ใช้กรอกเฉพาะยอด/วันที่/หมวด แต่เว้นชื่อ-จำนวน-ประเภท
  const slipOnly: AssetDraft = {
    name: '', type: '', quantity: null, costPrice: 12.5, currentPrice: null,
    category: '', taxBucket: '', brokerChannel: 'manual', note: '',
  };
  const r = validateAssetDraft(slipOnly);
  assert.equal(r.ok, false);
  const fields = r.ok ? [] : r.errors.map((e) => e.field);
  assert.ok(fields.includes('name'), 'ต้องบังคับ name');
  assert.ok(fields.includes('type'), 'ต้องบังคับ type');
  assert.ok(fields.includes('quantity'), 'ต้องบังคับ quantity');
});

test('slip→portfolio draft: กรอก name+type+quantity (brokerChannel=manual) → ผ่าน', () => {
  const ok: AssetDraft = {
    name: 'NVDA', type: 'foreign_stock', quantity: 3, costPrice: 1000, currentPrice: null,
    category: '', taxBucket: '', brokerChannel: 'manual', note: 'from slip',
  };
  assert.equal(validateAssetDraft(ok).ok, true);
});
