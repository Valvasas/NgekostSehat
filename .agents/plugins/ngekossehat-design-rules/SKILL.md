---
name: ngekossehat-design-rules
description: Anti-slop, Tailwind v4, accessibility, and responsive engineering rules for NgekosSehat v3 redesign subagents.
---

# NgekosSehat v3 — Design & Engineering Rules

Before editing any page or component, read `/home/antigravity/ngekossehat/DESIGN.md`.

## 1. Visual & Anti-Slop Checklist
- **Canvas & Surfaces:** Use warm rice paper `#FAF8F5`, oat trays `#F2EDE4`, crisp white `#FFFFFF` cards, warm borders `#E4DDD0` / `#D6CFC2`, and `#0F172A` ink. Replace cold `bg-slate-50` / `border-slate-200` on primary surfaces where warm paper fits better.
- **Zero AI Slop:** No purple/indigo gradients, no gradient text, no pulsing pill badges above H1, no stick-figure SVG humans, no AI raster illustrations, no raw Unicode arrows/stars/checks (`→`, `★`, `✓`) as icons — always use `createLucideIcon(...)`.
- **3-Tier Hierarchy:** Every screen has at most ONE focal Tier-1 artifact (`.receipt-ticket`, `.card-3d`, or dark `#0F172A` highlight), Tier-2 interactive cards, and Tier-3 quiet `#F2EDE4` trays. Never nest rounded cards more than 2 layers deep.
- **Typography:** Only `Plus Jakarta Sans Variable` and `Caveat` (`.font-hand`, max 6 words, never for body/forms/tables). Always add `tabular-nums` to prices, calories, IMT/BMR/TDEE, percentages, and counts.

## 2. Mobile-First & Dual-Viewport Responsiveness (360px -> 1440px)
- **Zero Horizontal Overflow:** At `360px` and `390px` viewport widths, `document.documentElement.scrollWidth <= window.innerWidth` MUST hold on every page.
- **No Wide Tables on Mobile:** Any 4+ column table MUST render as clean stacked/grid cards on `< md` (`md:hidden`) and a crisp table on `>= md` (`hidden md:block`).
- **Touch Targets:** Every interactive button, chip, tab, and link MUST have `min-h-11` (`44px`) or `min-h-10` with comfortable hit area.
- **Modals & Sheets:** Always use `.modal-frame-outer` (`overflow-hidden rounded-t-3xl sm:rounded-3xl`) + sticky header + `.modal-scroll-body` (`overflow-y-auto`) inside `flex items-end justify-center sm:items-center sm:p-4`. Never let a scrollbar clip rounded borders.
- **Desktop Space Utilization:** Avoid floating `max-w-md` columns in empty desktop screens; use balanced 2-column / 12-column layouts (`lg:grid-cols-12`) with sticky sidebars/previews (`lg:sticky lg:top-20`).

## 3. Code & Architecture Integrity
- **No `innerHTML`:** Build all DOM nodes via `createEl`, `replaceContent`, and `createLucideIcon` from `../lib/dom`.
- **Keep `src/services/` Pure:** Do not modify `src/services/` or `src/api/localStore.ts` auth/seed contracts.
- **Preserve All Functional IDs & Hooks:** Keep existing form input IDs (`#auth-email`, `#auth-password`, `#auth-submit-btn`, `#auth-name`, `#auth-remember`, `#tour-budget-control`, `#paket`, `#tour-first-meal`, `#tour-hydration`, etc.), Guided Tour triggers, Confirm Dialogs, `beforeunload` dirty guard, and Chart.js target line plugin.
- **ESLint Clean:** Always use `import type` for TypeScript type-only imports (`@typescript-eslint/consistent-type-imports`) and no unused variables.
