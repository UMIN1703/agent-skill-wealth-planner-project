// โหลดสินทรัพย์ของผู้ใช้ (Supabase) หรือ fallback เป็นพอร์ตเดโม
// ใช้ร่วมกันระหว่างหน้า / (ภาพรวม) กับ /assets (รายการสินทรัพย์) — logic เดียว ไม่หลุดจากกัน
// CR-WPN-014: เติมราคา/เรตสดให้ของจริง (FX USD/THB · คริปโต · หุ้น ตปท.) — best-effort
import { auth } from '@/auth.ts';
import { listHoldings, resolveUserKey } from '@/lib/supabase.ts';
import { sampleAssets, type DisplayAsset } from '@/data/sampleAssets.ts';
import { getUsdThb, getFxRatesToThb, getCryptoPrices, getStockQuotesUsd, getThaiStockQuotes, cryptoSymbolFromName } from '@/lib/prices.ts';

const isUsd = (a: DisplayAsset) => (a.currency ?? '').toUpperCase() === 'USD';
const isCrypto = (a: DisplayAsset) => a.category === 'คริปโต' || a.type === 'คริปโต';
const isForeignStock = (a: DisplayAsset) => a.category === 'หุ้นต่างประเทศ' || (a.type ?? '').includes('ตปท');
const isThaiStock = (a: DisplayAsset) => a.category === 'หุ้นไทย' || a.type === 'หุ้นไทย';

/** เดา ticker หุ้นจากชื่อ (คอนเซอร์เวทีฟ) — ตัวพิมพ์ใหญ่ 1–5 ตัวติดกัน · ไม่พบ → null */
function tickerFromName(name: string): string | null {
  const m = name.toUpperCase().match(/\b[A-Z]{1,5}\b/);
  return m ? m[0] : null;
}

// สัญลักษณ์ที่ใช้ดึงราคา: ใช้ `symbol` ที่ผู้ใช้กรอก (แม่น) ก่อน ไม่งั้นค่อยเดาจากชื่อ (CR-WPN-016)
const cryptoSymOf = (a: DisplayAsset) => (a.symbol?.trim().toUpperCase() || cryptoSymbolFromName(a.name));
const stockSymOf = (a: DisplayAsset) => (a.symbol?.trim().toUpperCase() || tickerFromName(a.name));

/** เติมราคา/เรตสดลงในรายการ (ไม่แก้ต้นทุน) — ล้มเหลว/ไม่มี key → คงราคาที่กรอกเอง
 *  export ให้ LINE webhook/cron ใช้ด้วย (ให้ LINE แสดง P&L สดเหมือนเว็บ · CR-WPN-016 backlog) */
export async function applyLivePrices(assets: DisplayAsset[]): Promise<{ assets: DisplayAsset[]; usdThb: number | null }> {
  const cryptoSyms = assets.filter(isCrypto).map(cryptoSymOf).filter((s): s is string => !!s);
  const stockSyms = assets.filter(isForeignStock).map(stockSymOf).filter((s): s is string => !!s);
  const thaiSyms = assets.filter(isThaiStock).map(stockSymOf).filter((s): s is string => !!s); // ใช้ symbol/ticker (ชื่อไทยเดาไม่ได้)
  // สกุลต่างชาติที่ไม่ใช่ USD (USD ใช้ usdThb อยู่แล้ว) → ดึงเรตสดครั้งเดียว ให้มูลค่าแปลงสด (เงินสด/เงินสำรอง EUR/JPY/…)
  const otherFx = [...new Set(assets.map((a) => (a.currency ?? '').toUpperCase()).filter((c) => c && c !== 'THB' && c !== 'USD'))];

  const [usdThb, cryptoPrices, stockQuotes, fxRates, thaiQuotes] = await Promise.all([
    getUsdThb(),
    cryptoSyms.length ? getCryptoPrices(cryptoSyms) : Promise.resolve({} as Record<string, { usd: number; thb: number }>),
    stockSyms.length ? getStockQuotesUsd(stockSyms) : Promise.resolve({} as Record<string, number>),
    otherFx.length ? getFxRatesToThb(otherFx) : Promise.resolve({} as Record<string, number>),
    thaiSyms.length ? getThaiStockQuotes(thaiSyms) : Promise.resolve({} as Record<string, number>),
  ]);

  const out = assets.map((a) => {
    const copy: DisplayAsset = { ...a };
    const cur = (a.currency ?? '').toUpperCase();
    // มูลค่าสกุลต่างชาติ → แปลงด้วยเรตสด (ต้นทุนคงเรตเดิม) · USD ใช้ usdThb · สกุลอื่นใช้ fxRates
    if (cur === 'USD' && usdThb) copy.valueFx = usdThb;
    else if (cur && cur !== 'THB' && fxRates[cur]) copy.valueFx = fxRates[cur];

    if (isCrypto(a)) {
      const sym = cryptoSymOf(a);
      const p = sym ? cryptoPrices[sym] : undefined;
      if (p) {
        if (isUsd(a)) { copy.marketPrice = p.usd; if (usdThb) copy.valueFx = usdThb; }
        else { copy.marketPrice = p.thb; copy.valueFx = 1; } // สกุลบาท → ราคาเป็นบาทตรง
        copy.priceLive = true;
      }
    } else if (isForeignStock(a)) {
      const sym = stockSymOf(a);
      const q = sym ? stockQuotes[sym] : undefined;
      if (q != null) { copy.marketPrice = q; if (usdThb) copy.valueFx = usdThb; copy.priceLive = true; } // Finnhub = USD
    } else if (isThaiStock(a)) {
      const sym = stockSymOf(a);
      const q = sym ? thaiQuotes[sym] : undefined;
      if (q != null) { copy.marketPrice = q; copy.valueFx = 1; copy.priceLive = true; } // Yahoo .BK = ราคาบาทตรง
    }
    return copy;
  });
  return { assets: out, usdThb };
}

export async function loadAssets(): Promise<{ assets: DisplayAsset[]; isDemo: boolean; userKey: string | null; usdThb: number | null }> {
  const session = await auth();
  const userKey = await resolveUserKey(session);
  const real = userKey ? await listHoldings(userKey) : null;
  // ล็อกอินแล้ว + Supabase ตอบ (real เป็น array) → แสดงพอร์ตจริงของผู้ใช้ · ว่างก็คือว่างจริง (ไม่โชว์เดโม)
  if (userKey && real) {
    if (real.length === 0) return { assets: [], isDemo: false, userKey, usdThb: null };
    const live = await applyLivePrices(real);
    return { assets: live.assets, isDemo: false, userKey, usdThb: live.usdThb };
  }
  // ยังไม่ล็อกอิน (หรือยังไม่เชื่อมฐานข้อมูล) → พอร์ตตัวอย่างไว้พรีวิว (ป้ายเดโม · ไม่ยิง API สด)
  return { assets: sampleAssets, isDemo: true, userKey, usdThb: null };
}
