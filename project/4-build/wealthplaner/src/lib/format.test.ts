import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fmt, compact } from './format.ts';

test('fmt: ปัดเศษ + คั่นหลักพัน (th-TH)', () => {
  assert.equal(fmt(1234), '1,234');
  assert.equal(fmt(1234.5), '1,235');   // ปัดขึ้น
  assert.equal(fmt(1234.4), '1,234');   // ปัดลง
  assert.equal(fmt(0), '0');
  assert.equal(fmt(-1234), '-1,234');
  assert.equal(fmt(1000000), '1,000,000');
});

test('compact: M / k / เต็ม ตาม threshold', () => {
  assert.equal(compact(1_580_000), '1.58M'); // ≥1e6 → M (ทศนิยม 2)
  assert.equal(compact(1_000_000), '1.00M');
  assert.equal(compact(420_000), '420k');     // ≥1e4 → k (ปัดเป็นพัน)
  assert.equal(compact(10_000), '10k');       // ขอบ 1e4
  assert.equal(compact(9_800), '9,800');      // <1e4 → เต็ม (fmt)
  assert.equal(compact(9_999), '9,999');
});

test('compact: ค่าติดลบคงเครื่องหมาย', () => {
  assert.equal(compact(-1_500_000), '-1.50M');
  assert.equal(compact(-50_000), '-50k');
});
