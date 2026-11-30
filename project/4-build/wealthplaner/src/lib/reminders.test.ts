import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysSince, rebalanceDue, riskDue } from './reminders.ts';

const NOW = '2026-11-30';

test('daysSince: นับวันถูก · ไม่มีค่า → Infinity', () => {
  assert.equal(daysSince('2026-11-20', NOW), 10);
  assert.equal(daysSince('2026-05-30', NOW), 184);
  assert.equal(daysSince(undefined, NOW), Infinity);
  assert.equal(daysSince('ไม่ใช่วันที่', NOW), Infinity);
});

test('rebalanceDue: ครบ ~6 เดือน + ไม่เพิ่งเตือน → true', () => {
  assert.equal(rebalanceDue({ rebalancedAt: '2026-05-01' }, NOW), true);   // ~213 วัน
  assert.equal(rebalanceDue({ rebalancedAt: '2026-10-01' }, NOW), false);  // ~60 วัน ยังไม่ครบ
  assert.equal(rebalanceDue({}, NOW), false);                               // ไม่เคยตั้งเป้า → ไม่เตือน
  // ครบรอบแต่เพิ่งเตือนไป → ยังไม่เตือนซ้ำ
  assert.equal(rebalanceDue({ rebalancedAt: '2026-01-01', remindedRebalanceAt: '2026-11-01' }, NOW), false);
});

test('riskDue: ครบ 1 ปี + ไม่เพิ่งเตือน → true', () => {
  assert.equal(riskDue({ riskAssessedAt: '2025-10-01' }, NOW), true);      // >1 ปี
  assert.equal(riskDue({ riskAssessedAt: '2026-06-01' }, NOW), false);     // ~半ปี ยังไม่ครบ
  assert.equal(riskDue({}, NOW), false);                                    // ไม่เคยประเมิน → ไม่เตือน
  assert.equal(riskDue({ riskAssessedAt: '2024-01-01', remindedRiskAt: '2026-06-01' }, NOW), false); // เพิ่งเตือน
});
