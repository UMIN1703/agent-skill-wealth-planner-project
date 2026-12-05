#!/usr/bin/env bash
# WealthPlanner — rollback script (devops-release · G6) · Cloudflare Pages
# แก้ใหม่ให้ตรงแพลตฟอร์มจริง (เดิมเขียนไว้สำหรับ Vercel + supabase db reset = ผิด/อันตราย)
#
# โมเดล rollback ของแอปนี้:
#   - Web  : Cloudflare Pages — rebuild "โค้ดเวอร์ชันก่อนหน้า" แล้ว deploy ทับ (หรือ promote deployment เดิมใน dashboard)
#   - DB   : Supabase migration เป็น ADDITIVE → ถอยโค้ด "ไม่ต้อง" ถอย schema (โค้ดเก่า backward-compatible)
#            ⚠️ ห้าม `supabase db reset` เด็ดขาด (จะล้างข้อมูลผู้ใช้)
#
# กติกา (ตรงกับ working condition + gate):
#   - รันจริงได้เมื่อ wrangler ล็อกอิน + มีประวัติ deployment เท่านั้น · ขาด = EXIT บอกชัด ไม่แกล้งผ่าน
#   - "ไม่เคยซ้อม = NO-GO" → รัน --rehearse ให้สำเร็จ 1 รอบก่อน (deploy โค้ดปัจจุบันขึ้น preview + health check
#     โดยไม่แตะ production) · สำเร็จแล้วเขียนหลักฐานลง rollback-rehearsal.log
#
# การใช้งาน:
#   ./rollback.sh --rehearse              # ซ้อม: build+deploy ขึ้น preview branch + health check (ไม่แตะ prod)
#   ./rollback.sh --to <git-ref>          # ถอย production ไปโค้ด ref นั้น (ต้องซ้อมสำเร็จก่อน + ยืนยัน)
#   ./rollback.sh --dry-run               # พิมพ์ขั้นตอน ไม่รันจริง
#   (หรือถอยแบบ instant: Cloudflare dashboard → Deployments → Rollback to this deployment)
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$HERE/../4-build/wealthplaner"
LOG="$HERE/rollback-rehearsal.log"

PROJECT="wealthplaner"                 # Cloudflare Pages project name
OUT=".vercel/output/static"            # next-on-pages output (pages_build_output_dir)
PROD_BRANCH="feature/F008-login-sso"   # production branch ของ Cloudflare Pages
PREVIEW_BRANCH="cc-rollback-rehearse"  # branch สำหรับ preview (ไม่ใช่ prod → ไม่กระทบของจริง)
HEALTH_PATH="/api/line/webhook"        # endpoint เช็กสุขภาพ (คืน JSON health 200)

MODE="prod"; TARGET=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --rehearse) MODE="rehearse"; shift ;;
    --dry-run)  MODE="dry"; shift ;;
    --to)       TARGET="${2:-}"; shift 2 ;;
    -h|--help)  grep '^#' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) echo "unknown arg: $1" >&2; exit 2 ;;
  esac
done

log() { printf '\033[0;36m▶ %s\033[0m\n' "$*"; }
ok()  { printf '\033[0;32m✓ %s\033[0m\n' "$*"; }
die() { printf '\033[0;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }

# ---- preflight: ไม่มีของจริง = หยุด (ห้ามปั้น) ----
preflight() {
  log "preflight — ตรวจเครื่องมือ + ล็อกอิน + ประวัติ deployment"
  command -v npx >/dev/null || die "ไม่พบ npx (ต้องมี Node) "
  command -v git >/dev/null || die "ไม่พบ git"
  command -v curl >/dev/null || die "ไม่พบ curl"
  ( cd "$APP_DIR" && npx wrangler whoami >/dev/null 2>&1 ) || die "wrangler ยังไม่ล็อกอิน — รัน: npx wrangler login (Class B)"
  local n
  n=$( cd "$APP_DIR" && npx wrangler pages deployment list --project-name "$PROJECT" 2>/dev/null | grep -cE 'Production|Preview' || true )
  [[ "${n:-0}" -ge 1 ]] || die "ไม่พบประวัติ deployment ของ project '$PROJECT' — ยังไม่มีเวอร์ชันให้ถอยกลับ"
  ok "wrangler ล็อกอิน + มีประวัติ deployment ($n)"
}

health() { # $1 = base url
  local code
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$1$HEALTH_PATH" || echo 000)
  [[ "$code" == "200" ]] || return 1
}

# ---- build โค้ดปัจจุบัน (หรือ ref ที่ checkout ไว้) → ออก static ----
build() {
  log "build (next-on-pages) …"
  if [[ "$MODE" == "dry" ]]; then echo "    DRY: (cd $APP_DIR && npm run pages:build)"; return; fi
  ( cd "$APP_DIR" && npm run pages:build >/dev/null ) || die "build ล้มเหลว"
  ok "build สำเร็จ ($OUT)"
}

case "$MODE" in
  dry)
    log "DRY-RUN — ไม่รันจริง"
    echo "    1) build: cd $APP_DIR && npm run pages:build"
    echo "    2) rehearse: wrangler pages deploy $OUT --project-name $PROJECT --branch $PREVIEW_BRANCH   # preview (ไม่แตะ prod)"
    echo "    3) health:  curl <preview-url>$HEALTH_PATH  (ต้อง 200)"
    echo "    4) prod rollback: git checkout <ref> → build → wrangler pages deploy $OUT --project-name $PROJECT --branch $PROD_BRANCH"
    echo "    DB: ไม่ทำอะไร (additive · backward-compatible) · ห้าม supabase db reset"
    ok "ดูขั้นตอนครบ (ไม่มีการเปลี่ยนแปลง)"
    ;;

  rehearse)
    preflight
    log "REHEARSE — deploy โค้ดปัจจุบันขึ้น preview branch '$PREVIEW_BRANCH' (ไม่แตะ production)"
    t0=$(date +%s)
    build
    log "deploy → preview"
    url=$( cd "$APP_DIR" && npx wrangler pages deploy "$OUT" --project-name "$PROJECT" --branch "$PREVIEW_BRANCH" 2>&1 \
            | grep -oE 'https://[a-z0-9-]+\.wealthplaner\.pages\.dev' | head -1 )
    [[ -n "$url" ]] || die "ไม่ได้ URL preview กลับมา — ดู log การ deploy"
    ok "preview: $url"
    log "health check preview …"
    health "$url" && ok "health 200 (preview ใช้งานได้)" || die "health check preview ล้มเหลว — กลไก deploy มีปัญหา"
    t1=$(date +%s); dur=$(( t1 - t0 ))
    printf '%s | rehearse ok | preview=%s | duration=%ss | by=%s\n' "$(date -u +%FT%TZ)" "$url" "$dur" "${USER:-unknown}" >> "$LOG"
    ok "ซ้อมสำเร็จใน ${dur}s — บันทึกหลักฐานลง $LOG"
    echo ""
    echo "→ ปิด G6: เติมบรรทัดนี้ลง REL-WPN-001.md ว่า 'rollback rehearsed · ${dur}s · health 200'"
    echo "  production ไม่ถูกแตะ · DB additive (ไม่ต้องถอย schema)"
    ;;

  prod)
    preflight
    [[ -n "$TARGET" ]] || die "production rollback ต้องมี --to <git-ref> (เช่น commit/tag ของเวอร์ชันก่อนหน้า)"
    grep -q "rehearse ok" "$LOG" 2>/dev/null || die "ยังไม่มีหลักฐานการซ้อมใน $LOG — รัน --rehearse ให้สำเร็จก่อน (กฎ: ไม่เคยซ้อม = NO-GO)"
    git rev-parse --verify "$TARGET" >/dev/null 2>&1 || die "ไม่พบ git ref '$TARGET'"
    read -r -p "ยืนยันถอย PRODUCTION ไปโค้ด '$TARGET' ? (พิมพ์ yes): " c; [[ "$c" == "yes" ]] || die "ยกเลิก"

    t0=$(date +%s)
    # build ref เป้าหมายใน worktree แยก (ไม่กวน working tree ปัจจุบัน)
    WT="$(mktemp -d)/wpn-rollback"
    log "สร้าง worktree ที่ $TARGET"
    git worktree add --force "$WT" "$TARGET" >/dev/null || die "สร้าง worktree ไม่ได้"
    trap 'git worktree remove --force "$WT" 2>/dev/null || true; git worktree prune 2>/dev/null || true' EXIT
    WTAPP="$WT/project/4-build/wealthplaner"
    log "ติดตั้ง deps + build โค้ดเวอร์ชันเป้าหมาย"
    ( cd "$WTAPP" && npm ci >/dev/null && npm run pages:build >/dev/null ) || die "build ref เป้าหมายล้มเหลว"
    log "deploy → PRODUCTION (branch $PROD_BRANCH)"
    ( cd "$WTAPP" && npx wrangler pages deploy "$OUT" --project-name "$PROJECT" --branch "$PROD_BRANCH" ) || die "deploy production ล้มเหลว"
    log "health check production …"
    health "https://wealthplaner.pages.dev" && ok "health 200" || die "health check ล้มเหลวหลังถอย — ดูด่วน (อาจต้อง promote deployment เดิมใน dashboard)"
    t1=$(date +%s); dur=$(( t1 - t0 ))
    printf '%s | PROD rollback | target=%s | duration=%ss | by=%s\n' "$(date -u +%FT%TZ)" "$TARGET" "$dur" "${USER:-unknown}" >> "$LOG"
    ok "ถอย production ไป $TARGET เสร็จใน ${dur}s · DB ไม่แตะ (additive) — บันทึกลง $LOG"
    ;;
esac
