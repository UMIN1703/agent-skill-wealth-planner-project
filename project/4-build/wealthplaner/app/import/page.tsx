'use client';

// หน้านำเข้าพอร์ตจาก Google Sheet (CR-WPN-008 เฟส 3 · CR-WPN-020)
// วางลิงก์ชีต → "ดูตัวอย่าง" (อ่าน+map) → "ยืนยันนำเข้า" (บันทึกลง Supabase)
// policy: รายงานแถวที่ผิด ไม่นำเข้าเงียบบางส่วน · สแกนหาแถวหัวคอลัมน์จริงเอง (ข้าม title)

import { useState } from 'react';
import { ArrowDownToLine, AlertTriangle } from 'lucide-react';

type SheetPreview = { count: number; newCount: number; updateCount: number; errorCount: number; errors: { row: number; message: string }[]; sample: { name: string; type: string; quantity: number }[] };

export default function ImportPage() {
  const [sheetUrl, setSheetUrl] = useState('');
  const [sheetBusy, setSheetBusy] = useState(false);
  const [preview, setPreview] = useState<SheetPreview | null>(null);
  const [sheetMsg, setSheetMsg] = useState<{ kind: 'ok' | 'error'; text: string; reauth?: boolean } | null>(null);
  const [tabs, setTabs] = useState<{ gid: string; title: string }[]>([]);
  const [gid, setGid] = useState<string>(''); // แท็บที่เลือก (ว่าง = แท็บแรก/ตามลิงก์)

  // commit=false พรีวิว (นับ+errors), true บันทึกจริง · gidOverride ใช้ตอนสลับแท็บ (เลี่ยง setState async)
  async function callSheet(commit: boolean, gidOverride?: string) {
    const useGid = gidOverride ?? gid;
    setSheetBusy(true); setSheetMsg(null);
    try {
      const r = await fetch('/api/import/sheet', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: sheetUrl, commit, gid: useGid || undefined }),
      });
      const d = (await r.json()) as { ok: boolean; preview?: boolean; reason?: string; needReauth?: boolean; tabs?: { gid: string; title: string }[]; gid?: string } & Partial<SheetPreview> & { inserted?: number; updated?: number };
      if (d.tabs && d.tabs.length) { setTabs(d.tabs); if (d.gid) setGid(d.gid); } // จดรายชื่อแท็บ + แท็บที่ระบบใช้จริง
      if (!d.ok) { setPreview(null); setSheetMsg({ kind: 'error', text: d.reason ?? 'นำเข้าไม่สำเร็จ', reauth: d.needReauth }); }
      else if (d.preview) {
        setPreview({ count: d.count ?? 0, newCount: d.newCount ?? 0, updateCount: d.updateCount ?? 0, errorCount: d.errorCount ?? 0, errors: d.errors ?? [], sample: d.sample ?? [] });
        setSheetMsg({ kind: 'ok', text: `พบ ${d.count ?? 0} รายการ · เพิ่มใหม่ ${d.newCount ?? 0} · อัปเดต ${d.updateCount ?? 0}${d.errorCount ? ` · ข้าม ${d.errorCount} แถว` : ''}` });
      }
      else { setPreview(null); setSheetMsg({ kind: 'ok', text: `สำเร็จ · เพิ่มใหม่ ${d.inserted ?? 0} · อัปเดต ${d.updated ?? 0} รายการ${d.errorCount ? ` · ข้าม ${d.errorCount}` : ''} — ดูที่หน้าพอร์ต` }); }
    } catch { setSheetMsg({ kind: 'error', text: 'เครือข่ายขัดข้อง ลองใหม่' }); }
    finally { setSheetBusy(false); }
  }

  return (
    <main className="app">
      <div className="topbar">
        <h1>นำเข้าจาก Google Sheet</h1>
      </div>

      <section className="card form">
        <div className="field">
          <label htmlFor="sheet-url">วางลิงก์ชีต</label>
          <input
            id="sheet-url" className="input" placeholder="https://docs.google.com/spreadsheets/d/..."
            value={sheetUrl} onChange={(e) => { setSheetUrl(e.target.value); setPreview(null); setSheetMsg(null); setTabs([]); setGid(''); }}
          />
        </div>
        {tabs.length > 1 && (
          <div className="field">
            <label htmlFor="sheet-tab">แท็บในชีต</label>
            <select id="sheet-tab" className="input" value={gid}
              onChange={(e) => { setGid(e.target.value); setPreview(null); callSheet(false, e.target.value); }}>
              {tabs.map((t) => <option key={t.gid} value={t.gid}>{t.title}</option>)}
            </select>
          </div>
        )}
        <div className="btnrow">
          <button type="button" className="btn-ghost" disabled={sheetBusy || sheetUrl.trim() === ''} onClick={() => callSheet(false)}>
            {sheetBusy && !preview ? 'กำลังอ่าน…' : 'ตรวจสอบข้อมูล'}
          </button>
          <button type="button" className="btn-primary" disabled={sheetBusy || !preview || preview.count === 0} onClick={() => callSheet(true)}>
            <ArrowDownToLine size={18} /> ยืนยันนำเข้า{preview ? ` (${preview.count})` : ''}
          </button>
        </div>
        {sheetMsg && (
          <div className={'notice ' + (sheetMsg.kind === 'error' ? 'error' : 'warn')} role="status">
            {sheetMsg.text}
            {sheetMsg.reauth && (
              <a href="/login?callbackUrl=/import" className="btn-primary" style={{ display: 'inline-flex', width: 'auto', padding: '7px 14px', marginTop: 8 }}>
                เข้าสู่ระบบ Google ใหม่
              </a>
            )}
          </div>
        )}
        {preview && (preview.sample.length > 0 || preview.errors.length > 0) && (
          <div className="err-block">
            {preview.sample.map((s, i) => <p className="err-row" key={i}>{s.name} · {s.type} · {s.quantity} หน่วย</p>)}
            {preview.errors.map((e, i) => <p className="err-row" key={'e' + i}><AlertTriangle size={13} /> {e.message}</p>)}
          </div>
        )}
        <p className="note-muted">ต้องเข้าสู่ระบบด้วย Google (หรือเชื่อม Google) + แชร์สิทธิ์อ่านชีต · ระบบหาแถวหัวคอลัมน์เอง แล้ว map Category/Sub-type/Asset/Quantity/Cost/Current Value/Note/Tax Bucket · <strong>นำเข้าซ้ำได้</strong> — รายการชื่อเดิมจะถูกอัปเดตทับ ไม่สร้างซ้ำ</p>
      </section>
    </main>
  );
}
