// เชื่อมบัญชี LINE OA เข้ากับพอร์ต (Batch 5.1b · CR-WPN-018)
// ผู้ใช้กดลิงก์จาก OA (?t=signed messaging userId) → login → map messaging userId → portfolio key
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { auth } from '@/auth.ts';
import { verifyClaim } from '@/lib/claim.ts';
import { resolveUserKey } from '@/lib/supabase.ts';
import { saveOaLink } from '@/lib/oaLink.ts';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

function Msg({ ok, title, children }: { ok: boolean; title: string; children: React.ReactNode }) {
  return (
    <main className="app" style={{ maxWidth: 460, margin: '0 auto' }}>
      <section className="card" style={{ textAlign: 'center', paddingTop: 28, paddingBottom: 28 }}>
        <span style={{
          width: 56, height: 56, borderRadius: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          background: ok ? 'color-mix(in srgb, var(--gain) 16%, transparent)' : 'color-mix(in srgb, var(--loss) 16%, transparent)',
          border: `1px solid ${ok ? 'var(--gain)' : 'var(--loss)'}`, color: ok ? 'var(--gain)' : 'var(--loss)',
        }}>
          {ok ? <ShieldCheck size={28} /> : <AlertTriangle size={28} />}
        </span>
        <h1 style={{ fontSize: 19, margin: '14px 0 6px' }}>{title}</h1>
        <div style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7 }}>{children}</div>
      </section>
    </main>
  );
}

export default async function LineLinkPage({ searchParams }: { searchParams: { t?: string } }) {
  const t = searchParams?.t;
  const claim = await verifyClaim(t);
  if (!claim || claim.id !== 'oalink') {
    return <Msg ok={false} title="ลิงก์ไม่ถูกต้องหรือหมดอายุ">กรุณากลับไปที่แชท LINE แล้วพิมพ์ “สรุปพอร์ต” เพื่อขอลิงก์เชื่อมบัญชีใหม่</Msg>;
  }

  const session = await auth();
  if (!session?.user) redirect(`/login?callbackUrl=${encodeURIComponent('/line/link?t=' + t)}`);

  const portfolioKey = await resolveUserKey(session);
  if (!portfolioKey) {
    return <Msg ok={false} title="ระบุบัญชีไม่ได้">กรุณาเข้าสู่ระบบด้วย LINE (บัญชีเดียวกับที่ใช้เก็บพอร์ต) แล้วลองใหม่</Msg>;
  }

  const saved = await saveOaLink(claim.u, portfolioKey); // claim.u = messaging userId
  if (!saved) {
    return <Msg ok={false} title="เชื่อมบัญชีไม่สำเร็จ">ระบบจัดเก็บยังไม่พร้อม (KV) โปรดลองใหม่ภายหลัง</Msg>;
  }

  return (
    <Msg ok title="เชื่อมบัญชีสำเร็จ ✅">
      กลับไปที่แชท LINE แล้วพิมพ์ <b style={{ color: 'var(--text)' }}>“สรุปพอร์ต”</b> ได้เลย — ระบบจะแสดงพอร์ตของคุณให้
      <div style={{ marginTop: 16 }}>
        <Link href="/" className="btn-primary" style={{ display: 'inline-flex' }}>เปิดแอป WealthPlanner</Link>
      </div>
    </Msg>
  );
}
