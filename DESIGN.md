---
version: 3.0
name: NgekosSehat — Warm Kost Table & Perforated Market Receipt
description: A warm, tactile Indonesian student-nutrition web application built on warm rice-paper surfaces (#FAF8F5 and #F2EDE4), crisp ceramic cards, dark ink outlines (#0F172A), emerald nutrition accents (#047857 / #059669), and a single high-contrast egg-omelet amber CTA (#F59E0B with #0F172A ink). Combines 3D spatial meal trays, ceramic Isi Piringku visualizers, perforated thermal market receipts, and real food photography — strictly free of generic AI-slop gradients, stick-figure human SVGs, and mobile horizontal overflow.

colors:
  canvas-paper: "#FAF8F5"
  canvas-oat: "#F2EDE4"
  surface-card: "#FFFFFF"
  hairline-warm: "#E4DDD0"
  border-strong: "#D6CFC2"
  ink-primary: "#0F172A"
  ink-secondary: "#475569"
  ink-muted: "#64748B"
  brand-emerald: "#059669"
  action-primary: "#047857"
  emerald-soft: "#ECFDF5"
  emerald-muted: "#D1FAE5"
  action-accent: "#F59E0B"
  amber-soft: "#FEF3C7"
  amber-ink: "#B45309"
  status-danger: "#DC2626"
  danger-soft: "#FEE2E2"
  status-info: "#0284C7"
  info-soft: "#E0F2FE"

typography:
  display-hero:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.4vw, 3.625rem)"
    fontWeight: 800
    lineHeight: 1.06
    letterSpacing: "-0.03em"
  section-h2:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 2.8vw, 2.375rem)"
    fontWeight: 800
    lineHeight: 1.14
    letterSpacing: "-0.025em"
  page-h1:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "1.125rem / 1.375rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  card-h3:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "0.9375rem–1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0"
  overline:
    fontFamily: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.08em"
  hand-accent:
    fontFamily: "'Caveat', cursive"
    fontSize: "1.35rem–1.85rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0"
---

# DESIGN.md — NgekosSehat v3 ("Warm Kost Table & Perforated Market Receipt")

## 1. Visual Theme & Atmosphere
- **Concept:** Warm Indonesian student-kost authenticity meets modern consumer-product craft. Every screen feels like a real physical desk: warm rice paper (`#FAF8F5`), oat linen trays (`#F2EDE4`), glazed ceramic plates, torn calendar leaves, and perforated thermal market receipts (`#FFFFFF` / `#0F172A`) anchored by real food photography (`./photos/*.webp`).
- **Voice & Tone:** Warm, witty, casual Indonesian (`aku–kamu`) — never preachy, never robotic, never cluttered with internal competition/SRS jargon on product surfaces.
- **Density:** Deliberate 3-tier hierarchy (Focal Artifact -> Interactive Content Cards -> Quiet Trays). Generous breathing room on desktop (`1280px+`), thumb-zone efficiency and plates-first ordering on smartphones (`360px–430px`).

## 2. Color Palette & Roles
| Semantic Name | Food Name | Hex | Role & WCAG AA Contrast Rule |
|---|---|---|---|
| `canvas-paper` | Putih Nasi Hangat | `#FAF8F5` | Primary page canvas across all 9 HTML pages |
| `canvas-oat` | Krem Meja Kost | `#F2EDE4` | Desktop sidebar surface, alternating landing bands, quiet filter trays |
| `surface-card` | Putih Piring | `#FFFFFF` | Interactive cards, meal plates, active modals, receipt tickets |
| `hairline-warm` | Garis Kertas | `#E4DDD0` | Quiet structural borders on Tier-3 containers and table rules |
| `ink-primary` | Hitam Kecap | `#0F172A` | Primary typography, 1.5px tactile sketch borders, dark editorial contrast bands |
| `ink-secondary` | Abu Arang | `#475569` | Body copy, descriptions, secondary labels (>7:1 contrast on `#FAF8F5` & `#FFFFFF`) |
| `brand-emerald` | Hijau Kangkung | `#059669` | Icons, progress bars, verified marks, active borders. **NEVER put normal white text directly on `#059669`** |
| `action-primary` | Hijau Kangkung Tua | `#047857` | Filled primary buttons with `#FFFFFF` text (`5.48:1` WCAG AA) |
| `action-accent` | Kuning Telur Dadar | `#F59E0B` | Single highest-priority CTA per view. **ALWAYS use `#0F172A` dark ink (`8.31:1`)** |
| `status-danger` | Merah Sambal | `#DC2626` | Validation errors, over-budget delta, destructive actions |
| `status-info` | Biru Langit Pantura | `#0284C7` | Hydration tracker, rice-cooker badge, IMT Kurus indicator |

## 3. Typography Rules
- **Font Families (Strictly 2 local bundled fonts via `src/lib/fonts.ts`):**
  1. `Plus Jakarta Sans Variable` — All headings, body copy, labels, buttons, tables, and numeric KPIs.
  2. `Caveat` (700) — Strictly for short handwritten human annotations (max 6 words) and stamps. **NEVER** use `Caveat` for paragraphs, form labels, buttons, or tables.
- **Numeric Discipline:** Apply `.tabular-nums` (`font-variant-numeric: tabular-nums`) to every Rupiah price, calorie count, IMT/BMR/TDEE value, percentage, and table column.
- **Line Measure:** Constrain prose paragraphs to `max-w-[62ch]` (`<= 65ch`).

## 4. Component Stylings
- **Buttons (`src/components/button.ts`):** `min-h-11` (`44px`), `rounded-xl`, `border-[1.5px] border-slate-900`, `.sketch-press` hard offset shadow (`2px 3px 0 0 #0F172A`), `:active` tactile press (`translate(1px, 2px) scale(0.97)` in `75ms`), loading spinner state.
- **Inputs (`src/components/input.ts`):** Explicit `<label for>`, `min-h-11`, `rounded-xl`, warm border `#D6CFC2` focusing to `#059669`, `tabular-nums`, inline prefix/unit suffixes, `aria-invalid` + `aria-describedby` error feedback.
- **Meal Cards (`src/components/mealCard.ts`):** Tier-2 ceramic food card with `84×84px` (`sm:h-24 sm:w-24`) real food photo (`./photos/*.webp`), ceramic frame + slot time badge, crisp tabular price pill (`bg-[#FAF8F5] border border-[#E4DDD0]`), max 3 clean neutral pills + optional `Bisa Rice Cooker` badge, and responsive footer (`Lihat resep`, circular `Tukar menu`, tactile `Tandai dimakan` toggle with satisfied emerald checked state).
- **Perforated Receipts (`.receipt-ticket`):** White or `#0F172A` thermal-ticket surface with `.receipt-perforation` sawtooth/scallop edge and `.dashed-receipt-rule` dividers — used for Hero 3D receipt, 30-second Calculator output, Profil Gizi live preview, Hasil allocation board, and Demo Pass ticket.
- **Modals & Bottom Sheets (`.modal-frame-outer` + `.modal-scroll-body`):** Outer frame uses `overflow-hidden` with `rounded-t-3xl sm:rounded-3xl` + sticky header + inner scrollable body so native scrollbars never clip rounded corners.

## 5. Layout Principles
- **Spacing Scale:** Strict 4px/8px grid (`gap-3` / `gap-4` / `gap-5`, card padding `p-4` to `p-6`).
- **App Shell (`src/components/appShell.ts`):**
  - Desktop (`>= 1024px` / `lg`): Sticky `264px` warm oat sidebar (`#F2EDE4`, `border-r border-[#E4DDD0]`) with grouped navigation (`RUANG MAKAN` and `KURASI KOMUNITAS`) + clean `max-w-6xl` workspace canvas on `#FAF8F5`.
  - Mobile (`< 1024px`): Compact glass-warm header (`bg-[#FAF8F5]/92 backdrop-blur-md`) + `pb-24` content area + 5-tab `BottomNav` with `pb-safe`.
- **Plates-First Mobile Hierarchy (`beranda.html`):** On `< lg`, meal plates (`#paket`) appear right below a compact quick-budget bar; detailed equipment/dietary filters tuck cleanly into a collapsible drawer with an active filter count badge.

## 6. Depth, 3D & Elevation
- **Tier 1 — Focal Artifact (max 1 per viewport):** `.perspective-stage` + `.card-3d` (CSS 3D `perspective: 1100px`, `transform-style: preserve-3d`, pointer-driven tilt clamped to `±6deg`, floating `translateZ(18px)` chips/receipts) or `.receipt-ticket` with `4px 4px 0 0 #0F172A`.
- **Tier 2 — Interactive Content Cards:** `#FFFFFF`, `1.5px solid #0F172A` (primary plates with colored sketch offset `#A7F3D0` / `#FDE68A`) or `1px solid #D6CFC2` with subtle `0 2px 0 0 #E4DDD0` base and `-2px` hover lift (`150ms cubic-bezier(0.23, 1, 0.32, 1)`).
- **Tier 3 — Quiet Trays:** `#F2EDE4` or transparent with `1px solid #E4DDD0`, zero shadow, zero nested cards.
- **Motion:** Fast `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`, `<200ms` for interactive controls). Full `prefers-reduced-motion: reduce` support disables 3D tilt, float animations, and scroll reveals.

## 7. Do's and Don'ts (Anti-Slop Guardrails)
- **DO** use real food photography (`./photos/*.webp`) and crafted object emblems (ceramic bowls, cup noodles, warteg awning, rice cooker still-life, 3D Isi Piringku plate).
- **DO** use dual responsive layouts for data tables (`< md`: stacked/grid cards with zero horizontal scroll; `>= md`: clean editorial table).
- **DO** use `lucide` SVG icons exclusively via `createLucideIcon`.
- **DON'T** use purple/indigo/blue-violet gradients, neon glows, gradient text keywords, or pulsing biscuit pills above H1.
- **DON'T** draw stick-figure SVG human faces or generate AI raster illustrations.
- **DON'T** use raw Unicode arrows/stars/checks (`→`, `★`, `✓`) as UI icons.
- **DON'T** nest rounded cards more than 2 levels deep.
- **DON'T** use `innerHTML` with dynamic/user/database content (XSS guard).

## 8. Responsive Behavior
- **360px–430px (Smartphone):** Zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`). Touch targets `>= 44×44px` (`min-h-11`). Tables collapse into stacked cards. Modals slide up as bottom sheets (`items-end sm:items-center`). BottomNav sits above safe-area inset (`pb-safe`).
- **768px (Tablet `md`):** 2-column grids for cards, tables appear cleanly, split calculator stacks gracefully or enters 2-col.
- **1024px–1440px+ (Desktop `lg`/`xl`):** Sticky `264px` sidebar in AppShell, 12-column asymmetric workspaces (sticky control/preview column + primary content column), full 3D hero stage.

## 9. Agent Prompt Guide
- **Quick Colors:** Canvas `#FAF8F5`, Oat `#F2EDE4`, Card `#FFFFFF`, Warm Border `#E4DDD0`, Ink `#0F172A`, Secondary `#475569`, Primary Button `#047857` (white text), Accent CTA `#F59E0B` (`#0F172A` text).
- **Architecture Rule:** Keep `src/services/` 100% pure (no DOM/window/localStorage/fetch). Pages only call `src/api/` and `src/services/`. Never change `localStore.ts` auth error strings or test IDs.
