var e=`/* QiguanUI design tokens
 *
 * 引入方式（Tailwind v4）：
 *   @import "tailwindcss";
 *   @import "./styles/tokens.css";
 *
 * 这个文件是手写的，不是生成物：改它就是改源头。它同时被 registry 当作
 * \`styles\` 项发布，所以改完要跑 \`npm run build:registry\` 让下游能装到新值。
 */

/* 字体名兜底：仓库内由 styles/inter-font.css 提供 --font-inter */
:root {
  --font-inter: "Inter";
}

/* ---------------------------------------------------------------------------
 * QiguanUI theme tokens
 *
 * Layered as Tailwind v4 expects:
 *   @theme { ... }     primitives + ramp overrides → Tailwind utilities
 *   :root { ... }      semantic tokens (light mode) — reference primitives
 *   .dark { ... }      semantic overrides (dark mode) — landed when designed
 *   @theme inline {..} re-export of semantic tokens so they become utilities
 *
 * See docs/TOKENS.md for the token contract and the steps to add a token.
 * --------------------------------------------------------------------------- */

@theme {
  /* ----- 企管组件库 V0.1 —— 色彩规范 -----------------------------------------------
   * 来源：design-system/tokens.json（产数风险智判助手）。规范的族对应关系：
   *   primary → blue     success → emerald   warning → amber
   *   danger  → red      purple  → violet    orange  → orange
   *   neutral → gray     background.muted → gray-50
   *
   * ⚠️ 别以为「规范给的就是 Tailwind 默认色阶」—— **v4 不是 v3**。
   * v4 把整套色阶重写成 OKLCH 并重新调过，实测差得很明显：
   *   blue-500  v4 #3080FF   规范 #3B82F6
   *   emerald-5 v4 #00BB7F   规范 #10B981
   *   amber-500 v4 #F99C00   规范 #F59E0B
   *   red-500   v4 #FB2C36   规范 #EF4444
   *   violet-5  v4 #8D54FF   规范 #8B5CF6
   *   orange-5  v4 #FE6E00   规范 #F97316
   * 所以下面把规范覆盖的 7 个族**整段钉回规范的经典值**（只钉这 7 个族；
   * 相邻档如 /100 /300 /700 规范没给，同族补齐，保证渐变与暗色配对不跳档）。
   * 其余族（lime / pink / teal / sky / indigo / cyan / green / rose / zinc /
   * slate…）保持 Tailwind v4 默认，未被规范覆盖。
   * 页面底色 #F5F7FA 不属于任何色阶，单独声明为 --color-page。
   *
   * 语义层（:root / .dark）只引用这些名字 —— 「换规范」= 只改这一块。
   * --------------------------------------------------------------------------*/
  /* primary */
  --color-blue-50:  #EFF6FF;
  --color-blue-100: #DBEAFE;
  --color-blue-200: #BFDBFE;
  /* 规范只给到 /50 /200 /500 /600。/400 沿用 QiguanUI 自调值（比经典
     #60A5FA 更饱和），因为按钮 hover 渐变用它当起点，换掉会动到品牌感。 */
  --color-blue-400: #3392FF;
  --color-blue-500: #3B82F6;
  --color-blue-600: #2563EB;
  --color-blue-700: #1D4ED8;
  --color-blue-800: #1E40AF;
  --color-blue-900: #1E3A8A;
  --color-blue-950: #172554;

  /* success */
  --color-emerald-50:  #ECFDF5;
  --color-emerald-100: #D1FAE5;
  --color-emerald-200: #A7F3D0;
  --color-emerald-300: #6EE7B7;
  --color-emerald-400: #34D399;
  --color-emerald-500: #10B981;
  --color-emerald-600: #059669;
  --color-emerald-700: #047857;
  --color-emerald-800: #065F46;
  --color-emerald-900: #064E3B;
  --color-emerald-950: #022C22;

  /* warning */
  --color-amber-50:  #FFFBEB;
  --color-amber-100: #FEF3C7;
  --color-amber-200: #FDE68A;
  --color-amber-300: #FCD34D;
  --color-amber-400: #FBBF24;
  --color-amber-500: #F59E0B;
  --color-amber-600: #D97706;
  --color-amber-700: #B45309;
  --color-amber-800: #92400E;
  --color-amber-900: #78350F;
  --color-amber-950: #451A03;

  /* danger */
  --color-red-50:  #FEF2F2;
  --color-red-100: #FEE2E2;
  --color-red-200: #FECACA;
  --color-red-300: #FCA5A5;
  --color-red-400: #F87171;
  --color-red-500: #EF4444;
  --color-red-600: #DC2626;
  --color-red-700: #B91C1C;
  --color-red-800: #991B1B;
  --color-red-900: #7F1D1D;
  --color-red-950: #450A0A;

  /* purple */
  --color-violet-50:  #F5F3FF;
  --color-violet-100: #EDE9FE;
  --color-violet-200: #DDD6FE;
  --color-violet-300: #C4B5FD;
  --color-violet-400: #A78BFA;
  --color-violet-500: #8B5CF6;
  --color-violet-600: #7C3AED;
  --color-violet-700: #6D28D9;
  --color-violet-800: #5B21B6;
  --color-violet-900: #4C1D95;
  --color-violet-950: #2E1065;

  /* orange */
  --color-orange-50:  #FFF7ED;
  --color-orange-100: #FFEDD5;
  --color-orange-200: #FED7AA;
  --color-orange-300: #FDBA74;
  --color-orange-400: #FB923C;
  --color-orange-500: #F97316;
  --color-orange-600: #EA580C;
  --color-orange-700: #C2410C;
  --color-orange-800: #9A3412;
  --color-orange-900: #7C2D12;
  --color-orange-950: #431407;

  /* neutral */
  --color-gray-50:  #F9FAFB;
  --color-gray-100: #F3F4F6;
  --color-gray-200: #E5E7EB;
  --color-gray-300: #D1D5DB;
  --color-gray-400: #9CA3AF;
  --color-gray-500: #6B7280;
  --color-gray-600: #4B5563;
  --color-gray-700: #374151;
  --color-gray-800: #1F2937;
  --color-gray-900: #111827;
  --color-gray-950: #030712;

  /* 规范 background.page —— 浅灰画布，白色卡片和侧栏才浮得起来。 */
  --color-page: #F5F7FA;

  /* ----- 上一版规范（QiguanUI 1.x）留下的原语覆盖 -----------------------------
   * 语义层已经不再引用它们（neutral-100/200 已改指 gray；slate-200
   * 本就无引用），**删掉前三条不会带来任何渲染变化**，保留在这里只为
   * 了可回退。neutral-925 仍在生效：它是暗色模式的整页底色。
   * --------------------------------------------------------------------------*/
  --color-slate-200:   #ebeff5;
  --color-neutral-100: #f7f7f7;
  --color-neutral-200: #ebebeb;
  --color-neutral-925: #121212;

  /* ----- Accent ramp ---------------------------------------------------------
   * The CTA hue. Interactive/selection surfaces (primary button gradient,
   * ghost + link buttons, checkbox, radio, switch, slider, tabs, sidebar
   * selected, focus ring, date-range selection) reference accent-* instead of
   * a raw hue, so the whole system re-tints by overriding these eleven
   * variables — either in this file, or from a host project that imports it.
   * Defaults to the blue primitives above. Content/data blues (charts, status
   * chips, calendar events, info notifications) deliberately keep referencing
   * blue-*. Contract and caveats: docs/TOKENS.md §5.
   * --------------------------------------------------------------------------*/
  --color-accent-50:  var(--color-blue-50);
  --color-accent-100: var(--color-blue-100);
  --color-accent-200: var(--color-blue-200);
  --color-accent-300: var(--color-blue-300);
  --color-accent-400: var(--color-blue-400);
  --color-accent-500: var(--color-blue-500);
  --color-accent-600: var(--color-blue-600);
  --color-accent-700: var(--color-blue-700);
  --color-accent-800: var(--color-blue-800);
  --color-accent-900: var(--color-blue-900);
  --color-accent-950: var(--color-blue-950);

  /* ----- Typography ----------------------------------------------------------
   * Font sizes, weights, line-heights, and tracking all match Tailwind v4
   * defaults. The only override is the family: Inter, loaded via next/font
   * in app/layout.tsx, which exposes --font-inter to the document.
   * --------------------------------------------------------------------------*/
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif,
               "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol",
               "Noto Color Emoji";

  /* Monospace ramp for code blocks. Loaded via next/font in app/layout.tsx
   * (--font-mono-source → JetBrains Mono). Figma's spec uses IBM Plex Mono;
   * JetBrains Mono is the closest already-bundled face. */
  --font-mono: var(--font-mono-source), ui-monospace, "SFMono-Regular", Menlo,
               Consolas, "Liberation Mono", monospace;

  /* ----- Radii ---------------------------------------------------------------
   * Extra step between lg (8) and xl (12). Used by medium-size buttons.
   * Figma name: radius/2lg.
   * --------------------------------------------------------------------------*/
  --radius-2lg: 10px;
  /* Figma \`radius/2,5xl\`: kanban columns and other large inset panels. */
  --radius-2-5xl: 20px;
  --radius-notification-card: 10px;

  /* ----- Shadows -------------------------------------------------------------
   * 2xs, xs, 2xl and the inner shadows already match Tailwind v4. Sizes sm, md,
   * lg, xl follow the Figma 6%/10% recipe (slightly softer than Tailwind v4's
   * 10%/10% default).
   * --------------------------------------------------------------------------*/
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.06), 0 1px 3px 0 rgb(0 0 0 / 0.10);
  --shadow-md: 0 2px 4px -1px rgb(0 0 0 / 0.06), 0 4px 6px -1px rgb(0 0 0 / 0.10);
  --shadow-lg: 0 4px 6px -2px rgb(0 0 0 / 0.05), 0 10px 15px -3px rgb(0 0 0 / 0.10);
  --shadow-xl: 0 10px 10px -5px rgb(0 0 0 / 0.04), 0 20px 25px -5px rgb(0 0 0 / 0.10);

  /* Figma effect style "Background/Sidebar Elevation" — copied 1:1:
   *   DROP_SHADOW #00000005 offset(0,1) radius 0  spread 0  → 0 1px 0px  0 / 0.0196
   *   DROP_SHADOW #0000000F offset(0,1) radius 12 spread 0  → 0 1px 12px 0 / 0.0588
   *   DROP_SHADOW #00000052 offset(0,0) radius 1  spread 0  → 0 0   1px  0 / 0.3216
   * (alpha = hex byte / 255: 05→0.0196, 0F→0.0588, 52→0.3216). */
  --shadow-sidebar:
    0 1px 0 0 rgb(0 0 0 / 0.0196),
    0 1px 12px 0 rgb(0 0 0 / 0.0588),
    0 0 1px 0 rgb(0 0 0 / 0.3216);

  /* Figma effect style "Sidebar selected" — copied 1:1:
   *   DROP_SHADOW  color/blue/500 offset(0,0) radius 0 spread 1 → 0 0 0 1px blue-500
   *   INNER_SHADOW #FFFFFF40       offset(0,1) radius 0 spread 0 → inset 0 1px 0 0 / 0.251
   * (#FFFFFF40 alpha = 0x40/255 = 0.251). */
  --shadow-nav-selected:
    0 0 0 1px var(--color-accent-500),
    inset 0 1px 0 0 rgb(255 255 255 / 0.251);

  /* Checkbox checked/indeterminate surface (from the Figma Checkbox component):
   * inner top highlight + 1px inner blue edge over the primary gradient. */
  --shadow-checkbox-selected:
    inset 0 2px 0 0 rgb(255 255 255 / 0.25),
    inset 0 0 0 1px var(--color-accent-500);

  /* 1px contact shadow used on white cards/dropdown triggers sitting on the
   * secondary background (Figma drop shadow 0 1 1 5%). */
  --shadow-card: 0 1px 1px 0 rgb(0 0 0 / 0.05);

  /* Floating menu/dropdown panel (Figma → sidebar profile menu node 3823:3699):
   *   DROP_SHADOW #0000000A offset(0,1) radius 1 → 0 1px 1px 0 / 0.04
   *   DROP_SHADOW #00000005 offset(0,4) radius 4 → 0 4px 4px 0 / 0.02 */
  --shadow-dropdown:
    0 1px 1px 0 rgb(0 0 0 / 0.04),
    0 4px 4px 0 rgb(0 0 0 / 0.02);

  /* Floating template waitlist (Figma node 4117:32737). This extends the
   * sidebar elevation recipe with the two broad ambient layers used by the
   * signup surface. */
  --shadow-waitlist:
    0 0 6px 0 rgb(0 0 0 / 0.06),
    0 0 64px 0 rgb(0 0 0 / 0.16),
    0 0 1px 0 rgb(0 0 0 / 0.32),
    0 1px 12px 0 rgb(0 0 0 / 0.06),
    0 1px 0 0 rgb(0 0 0 / 0.02);

  /* Inner shadows (Figma names inner-shadow/*; Tailwind utility prefix is
   * inset-shadow-*).
   */
  --inset-shadow-2xs: inset 0 1px 0 0 rgb(0 0 0 / 0.05);
  --inset-shadow-xs:  inset 0 1px 1px 0 rgb(0 0 0 / 0.05);
  --inset-shadow-sm:  inset 0 2px 4px 0 rgb(0 0 0 / 0.05);
}

/* ---------------------------------------------------------------------------
 * Semantic tokens — light mode.
 *
 * All values reference primitives via var(--color-{family}-{shade}). Edit the
 * primitives in @theme above and these update automatically.
 *
 * Figma name on the left, var name on the right:
 *   foreground/full                  → --color-foreground-full
 *   foreground/icon/primary          → --color-foreground-icon-primary
 *   foreground/disabled              → --color-foreground-disabled
 *   foreground/disabled-danger       → --color-foreground-disabled-danger
 *   text/primary                     → --color-text-primary
 *   text/tertiary                    → --color-text-tertiary
 *   text/disabled-danger             → --color-text-disabled-danger
 *   background/primary/default       → --color-background-primary-default
 *   background/primary/hover         → --color-background-primary-hover
 *   background/primary/active        → --color-background-primary-active
 *   background/primary/disabled      → --color-background-primary-disabled
 *   background/secondary/default     → --color-background-secondary-default
 *   border/button/default            → --color-border-button-default
 *   border/button/hover              → --color-border-button-hover
 *   border/button/active             → --color-border-button-active
 *
 * Button gradients (linear, 180°, light stop → dark stop) sourced from the
 * blue/red primitives that each Button/{type}/{state} style references in
 * Figma. Direction inferred — confirm visually against Figma.
 * --------------------------------------------------------------------------- */
:root {
  /* ===== 企管组件库 V0.1 —— 规范语义层 ===========================================
   * 下面的名字与 tokens.json 一一对应，采样、对设计稿、改规范都看这一段。
   * 原有的 168 个语义 token 仍然存在（组件都在用），只不过改成引用这里。
   * 规范未定义的两个 -border（purple / orange）按族内浅一档补齐。
   * ==================================================================== */
  /* primary —— 规范的 primary 就是 accent 棑（blue-* / accent-* 同值） */
  --color-primary-main:   var(--color-accent-500);
  --color-primary-hover:  var(--color-accent-600);
  --color-primary-light:  var(--color-accent-50);
  --color-primary-border: var(--color-accent-200);

  --color-success-main:   var(--color-emerald-500);   /* #10B981 */
  --color-success-bg:     var(--color-emerald-50);    /* #ECFDF5 */
  --color-success-border: var(--color-emerald-200);   /* #A7F3D0 */

  --color-warning-main:   var(--color-amber-500);     /* #F59E0B */
  --color-warning-bg:     var(--color-amber-50);      /* #FFFBEB */
  --color-warning-border: var(--color-amber-200);     /* #FDE68A */

  --color-danger-main:    var(--color-red-500);       /* #EF4444 */
  --color-danger-bg:      var(--color-red-50);        /* #FEF2F2 */
  --color-danger-border:  var(--color-red-200);       /* #FECACA */

  --color-purple-main:    var(--color-violet-500);    /* #8B5CF6 */
  --color-purple-bg:      var(--color-violet-50);     /* #F5F3FF */
  --color-purple-border:  var(--color-violet-200);    /* 规范未定义，族内补齐 */

  --color-orange-main:    var(--color-orange-500);    /* #F97316 */
  --color-orange-bg:      var(--color-orange-50);     /* #FFF7ED */
  --color-orange-border:  var(--color-orange-200);    /* 规范未定义，族内补齐 */

  /* 规范 background —— page / surface / muted 三层 */
  --color-background-page:  var(--color-page);        /* #F5F7FA */
  --color-background-muted: var(--color-gray-50);     /* #F9FAFB */

  /* Foreground (icons + on-fill content) */
  --color-foreground-full:               var(--color-white);
  --color-foreground-icon-primary:       var(--color-gray-800);
  --color-foreground-icon-hover:         var(--color-black);
  --color-foreground-icon-secondary:     var(--color-gray-600);
  --color-foreground-icon-tertiary:      var(--color-gray-400);
  --color-foreground-icon-quaternary:    var(--color-gray-300);
  --color-foreground-icon-error:         var(--color-red-600);
  --color-foreground-icon-disabled:      var(--color-gray-300);
  --color-foreground-disabled:           var(--color-gray-400);
  --color-foreground-disabled-danger:    var(--color-red-300);
  --color-input-disabled-foreground:     var(--color-gray-300);
  --color-icon-button-disabled-foreground: var(--color-gray-300);
  --color-button-primary-disabled-foreground: var(--color-gray-400);

  /* Text */
  --color-text-primary:         var(--color-gray-800);
  --color-text-secondary:       var(--color-gray-600);
  --color-text-tertiary:        var(--color-gray-400);
  --color-text-disabled:        var(--color-gray-300);
  --color-text-disabled-danger: var(--color-red-300);
  --color-text-placeholder:     var(--color-gray-400);
  --color-text-error-primary:   var(--color-red-500);
  --color-input-disabled-text:  var(--color-gray-300);
  --color-text-white:           var(--color-white);

  /* Background */
  --color-background-full:              var(--color-white);
  --color-background-primary-default:   var(--color-white);
  /* 「卡内层表面」——卡片里面的那一小块内嵌面（KPI 卡的图标底、页脚条）。
     2026-09-22：随着 KPI 卡从灰底改成**白底卡**，这一层必须跟着反相 ——
     它原来是白色，在白卡上会整个消失。现在它比卡片深一档，
     「白卡 + 灰内层」这个组合才是能看出层次的。
     ⚠️ 这两个 token 目前只有 \`dashboard/stat-cards.tsx\` 在用，
     所以改它们等于改组件库的 KPI 卡语言，不会波及别处。 */
  --color-background-inner-default:     var(--color-gray-100);
  --color-background-primary-hover:     var(--color-gray-100);
  --color-background-primary-active:    var(--color-gray-200);
  --color-background-primary-disabled:  var(--color-gray-100);
  --color-input-disabled-background:    var(--color-gray-100);
  --color-background-secondary-default: var(--color-gray-100);
  --color-background-secondary-hover:   var(--color-gray-200);
  --color-background-tertiary-default:  var(--color-gray-200);
  --color-background-tertiary-hover:    var(--color-gray-300);
  --color-background-tertiary-error:    var(--color-red-100);
  --color-background-recent-hire-role:  var(--color-gray-100);
  --color-avatar-neutral-background:    var(--color-gray-300);
  /* Figma background/quaternary/default — first used by the Storage
   * dropzone's upload-icon disc (node 4106:26587). */
  --color-background-quaternary-default: var(--color-gray-300);
  --color-background-quaternary-hover:   var(--color-gray-400);
  --color-background-quaternary-error:   var(--color-red-200);
  --color-file-upload-icon-background:   var(--color-gray-300);
  --color-file-upload-icon-foreground:   var(--color-gray-400);
  --color-file-upload-icon-foreground-hover: var(--color-gray-600);

  /* Border */
  --color-border-button-default:   var(--color-gray-200);
  --color-border-button-hover:     var(--color-gray-300);
  --color-border-button-active:    var(--color-gray-400);
  --color-border-button-white:     var(--color-white);
  /* The system had no red border. Matches text/error/primary so an invalid
     field's edge and its message are the same red. */
  --color-border-error-default:    var(--color-red-500);
  --color-border-checkbox-default: var(--color-gray-300);
  --color-border-checkbox-hover:   var(--color-gray-400);
  --color-border-checkbox-active:  var(--color-gray-400);
  --color-border-checkbox-white:   var(--color-white);
  --color-border-component-detail-container: var(--color-gray-200);
  --color-border-ai-profile-card:             var(--color-gray-200);
  --color-border-table:            var(--color-gray-200);
  /* 页面级卡片的描边，比控件描边深一档。
   *
   * 卡片是白底、画布是 background/page(#F5F7FA)，两者亮度只差 1.05 ——
   * 用和输入框同一个 gray-200 描边时，1px 线在白底上等于看不见，整排 KPI
   * 卡会糊成一片。输入框不能一起加深（那会让边框比按钮还重），所以单开
   * 一档，只给"白底 + rounded-2xl"的页面卡片用。 */
  --color-border-card:             var(--color-gray-300);
  --color-border-button-group:     var(--color-gray-200);
  --color-border-sidebar-profile-hover: var(--color-gray-300);
  --color-separator-border:        var(--color-gray-200);
  --color-separator-border-strong: var(--color-gray-200);
  --color-border-focus-ring:       var(--color-accent-500);

  /* State */
  --color-state-success-text: var(--color-success-main);
  --color-state-success-base: var(--color-success-bg);

  /* Selected control interiors remain light on colored tracks in both themes. */
  --color-control-indicator-background:        var(--color-white);
  --color-control-indicator-background-subtle: var(--color-gray-100);
  --color-switch-off-chip-start:                var(--color-white);
  --color-switch-off-chip-end:                  var(--color-gray-100);
  /* Selected switch chip: the Figma comps use hexes a touch deeper than the
   * plain 500→600 ramp (#2473fe → #0450e2 for blue). Expressed as oklab mixes
   * of neighbouring accent stops so the recipe survives a re-tint. */
  --color-switch-on-chip-start:                 color-mix(in oklab, var(--color-accent-500) 63%, var(--color-accent-600));
  --color-switch-on-chip-end:                   color-mix(in oklab, var(--color-accent-600) 16%, var(--color-accent-700));
  /* KPI 卡左上角的图标底。同上：卡片是白的，图标底就得是灰的。 */
  --color-stat-card-icon-background:            var(--color-gray-100);
  --color-segmented-control-background:          var(--color-gray-100);
  --color-segmented-control-selected-background: var(--color-white);
  --color-theme-toggle-sidebar-background:       var(--color-gray-200);
  --color-theme-toggle-sidebar-selected-background: var(--color-white);
  /* Stepped against the composer: the pill is white and the add button is the
   * subtle grey sitting on it, so the control separates from the surface it
   * shares an edge with. Dark mode keeps its own pair, where the pill is the
   * lighter of the two and the button steps the other way. */
  --color-ai-chat-composer-add-background:       var(--color-gray-100);
  --color-ai-chat-composer-add-hover-background: var(--color-gray-200);
  /* Composer Panel (Figma node 4430:12203): the status tab hanging off the
   * card's top edge and the card's plus button are both neutral-200 in light
   * mode. Dark mode steps them up instead, so they still separate from the
   * neutral-800 card they touch. */
  --color-composer-panel-tab-background:         var(--color-gray-200);
  --color-composer-panel-add-background:         var(--color-gray-200);
  --color-composer-panel-add-hover-background:   var(--color-gray-300);
  /* Attachment tile edge: the Figma neutral-200 in light mode; dark mode
   * uses a translucent white so the ring reads on the neutral-800 card
   * (border/button/default is one neutral step away there and vanishes). */
  --color-composer-panel-tile-border:            var(--color-gray-200);
  /* Model picker provider rail: background/secondary in light mode, at
   * half opacity in dark so it recedes on the neutral-800 panel. */
  --color-composer-panel-rail-background:        var(--color-gray-100);
  /* Questionnaire (Figma nodes 4435:14749 / 4435:15042): the answer rows share
   * the card's background/primary surface in both modes, separated by their
   * border alone, and the "Other" row uses the stock Input untouched. The
   * single-select number key is background/secondary in light mode and one
   * tone lighter than the row in dark mode (never darker), stepping again
   * while its row is hovered so it stays legible on the lifted fill. */
  --color-questionnaire-key-background:          var(--color-gray-100);
  --color-questionnaire-key-hover-background:    var(--color-gray-200);
  --color-agent-progress-ring:                     var(--color-gray-700);
  --color-button-ghost-background:                var(--color-accent-100);
  --color-button-ghost-hover:                     var(--color-accent-200);
  --color-button-ghost-active:                    var(--color-accent-300);
  --color-button-ghost-disabled:                  var(--color-accent-50);
  --color-button-ghost-foreground:                var(--color-accent-700);
  --color-button-ghost-disabled-foreground:       var(--color-accent-300);
  --color-dropdown-item-hover-background:        var(--color-gray-100);
  --color-kbd-background:                        var(--color-gray-300);
  --color-kbd-foreground:                        var(--color-gray-600);
  --color-docs-file-chip-background:             var(--color-purple-bg);
  --color-docs-file-chip-border:                 var(--color-purple-border);
  --color-docs-file-chip-foreground:             var(--color-purple-main);
  --color-docs-command-accent:                    var(--color-purple-main);
  --color-docs-code-background:                   var(--color-background-primary-default);
  --color-docs-install-rail:                      var(--color-border-button-default);

  /* Recently shipped component badge. Kept semantic so its compact blue
   * surface can retain the same hierarchy in both themes. */
  --color-badge-neutral-background: var(--color-gray-200);
  --color-team-menu-count-background: var(--color-gray-200);
  --color-team-menu-count-foreground: var(--color-gray-600);
  --color-badge-new-background: var(--color-accent-100);
  --color-badge-new-text:       var(--color-accent-600);
  --color-tab-count-selected-background: var(--color-accent-100);
  --color-pill-tab-blue-selected-background: var(--color-accent-50);
  --color-pill-tab-blue-hover-background: var(--color-gray-100);

  /* Notification status-icon surfaces. */
  --color-notification-information-background: var(--color-primary-light);
  --color-notification-information-foreground: var(--color-primary-main);
  --color-notification-success-background:     var(--color-success-bg);
  --color-notification-success-foreground:     var(--color-success-main);
  --color-notification-error-background:       var(--color-danger-bg);
  --color-notification-error-foreground:       var(--color-danger-main);
  --color-notification-center-background:      var(--color-white);

  /* Table status chips. Dark mappings come from the medical dashboard table
   * in Figma (4139:7202, 4139:7240, 4139:7278, 4139:7315).
   *
   * ⚠️ 这些名字保留了组件库的 API（\`Chip color="lime"\` 等），但**色族已经
   * 换成规范的语义色** —— lime→success(emerald)、yellow→warning(amber)、
   * rose→danger(red)、purple→purple(violet)、blue→primary(blue)。
   * 所以 \`color="rose"\` 现在渲染的是规范的红，不是 Tailwind rose。
   * cyan 规范里没有，原样保留。 */
  --color-status-lime-background:   var(--color-success-bg);
  --color-status-lime-text:         var(--color-success-main);
  --color-status-yellow-background: var(--color-warning-bg);
  --color-status-yellow-text:       var(--color-warning-main);
  --color-status-rose-background:   var(--color-danger-bg);
  --color-status-rose-text:         var(--color-danger-main);
  --color-status-cyan-background:   var(--color-cyan-200);
  --color-status-cyan-text:         var(--color-cyan-800);
  --color-status-blue-background:   var(--color-primary-light);
  --color-status-blue-text:         var(--color-primary-main);
  --color-status-purple-background: var(--color-purple-bg);
  --color-status-purple-text:       var(--color-purple-main);
  --color-status-dot-green-halo:    var(--color-green-100);
  --color-status-dot-yellow-halo:   var(--color-warning-border);
  --color-status-dot-indigo-halo:   var(--color-indigo-100);

  /* Date range selection: the connecting band and its start/end caps. */
  --color-date-range-background:      var(--color-accent-100);
  --color-date-range-edge-background: var(--color-accent-300);

  /* Calendar event chips. Title/time stay separate so the original light
   * hierarchy remains intact while dark mode can normalize both to /300.
   * ⚠️ 规范里没有 lime 族，lime 已并入 emerald —— 所以 \`-lime-\` 与
   * \`-emerald-\` 两条现在同值。本应用没有日历界面，留着只为不动组件库 API；
   * 哪天要用日历，先给其中一条换族。 */
  --color-calendar-event-blue-background:    var(--color-blue-100);
  --color-calendar-event-blue-title:         var(--color-blue-700);
  --color-calendar-event-blue-time:          var(--color-blue-700);
  --color-calendar-event-pink-background:    var(--color-pink-100);
  --color-calendar-event-pink-title:         var(--color-pink-700);
  --color-calendar-event-pink-time:          var(--color-pink-700);
  --color-calendar-event-purple-background:  var(--color-violet-100);
  --color-calendar-event-purple-title:       var(--color-violet-700);
  --color-calendar-event-purple-time:        var(--color-violet-700);
  --color-calendar-event-lime-background:    var(--color-emerald-100);
  --color-calendar-event-lime-title:         var(--color-emerald-800);
  --color-calendar-event-lime-time:          var(--color-emerald-700);
  --color-calendar-event-emerald-background: var(--color-emerald-100);
  --color-calendar-event-emerald-title:      var(--color-emerald-800);
  --color-calendar-event-emerald-time:       var(--color-emerald-700);

  /* Placeholder colors that don't map cleanly to existing text tokens */
  --color-text-error-placeholder: var(--color-red-400);

  /* Charts (graphs) — shared neutrals + a categorical accent ramp.
   * \`track\` is the background bar/ring behind a series; \`cursor\` the hover
   * outline / dashed reference line; \`neutral\` a data color for "other"-style
   * slices. Each numbered accent pairs a base fill with a one-tone-darker
   * \`-active\` used for hover emphasis (the 400 → 500 recipe every chart
   * follows). Numbered (not hue-named) so the palette can be retuned without
   * renaming, mirroring the chart-1…n convention common to chart systems. */
  /* 这三条是图表的**结构性**灰（坐标轨道、游标、other 扇区），走规范的中性族；
   * 下面 chart-1…9 那串是**分类色板**，规范没有定义，整块保持原样。 */
  --color-chart-track:    var(--color-gray-200);
  --color-chart-cursor:   var(--color-gray-300);
  --color-chart-neutral:  var(--color-gray-300);
  --color-chart-1:        var(--color-teal-400);
  --color-chart-1-active: var(--color-teal-500);
  --color-chart-2:        var(--color-lime-400);
  --color-chart-2-active: var(--color-lime-500);
  --color-chart-3:        var(--color-pink-400);
  --color-chart-3-active: var(--color-pink-500);
  --color-chart-4:        var(--color-sky-400);
  --color-chart-4-active: var(--color-sky-500);
  --color-chart-5:        var(--color-purple-400);
  --color-chart-5-active: var(--color-purple-500);
  --color-chart-6:        var(--color-blue-400);
  --color-chart-6-active: var(--color-blue-500);
  --color-chart-7:        var(--color-emerald-400);
  --color-chart-7-active: var(--color-emerald-500);
  --color-chart-8:        var(--color-yellow-400);
  --color-chart-8-active: var(--color-yellow-500);
  --color-chart-9:        var(--color-indigo-400);
  --color-chart-9-active: var(--color-indigo-500);
  --color-chart-agents-bar:        var(--color-purple-300);
  --color-chart-agents-bar-active: var(--color-purple-400);

  /* Button gradients */
  --gradient-button-primary-default:  linear-gradient(180deg, var(--color-accent-500)    0%, var(--color-accent-600)    100%);
  --gradient-button-primary-hover:    linear-gradient(180deg, var(--color-accent-400)    0%, var(--color-accent-500)    100%);
  --gradient-button-primary-active:   linear-gradient(180deg, var(--color-accent-600)    0%, var(--color-accent-700)    100%);
  --gradient-button-primary-disabled: linear-gradient(180deg, var(--color-gray-200) 0%, var(--color-gray-300) 100%);

  --gradient-button-danger-default:   linear-gradient(180deg, var(--color-red-500) 0%, var(--color-red-600) 100%);
  --gradient-button-danger-hover:     linear-gradient(180deg, var(--color-red-400) 0%, var(--color-red-500) 100%);
  --gradient-button-danger-active:    linear-gradient(180deg, var(--color-red-600) 0%, var(--color-red-700) 100%);
  --gradient-button-danger-disabled:  linear-gradient(180deg, var(--color-red-100) 0%, var(--color-red-200) 100%);
}

.dark {
  /* 规范只定义了亮色。两类处理方式：
   *   1) 亮色里被改成更浅灰的文字类，在此钉回原来调好的暗色值，
   *      避免「浅灰文字落到深灰卡面」的对比度回退；
   *   2) 规范三元组补上对应的暗色配对（与旧的 lime/rose 暗色配对同口径）。
   * 靠这层间接，state-* / status-* 里引用规范 token 的那些行不用再自己写暗色值。 */
  /* 暗底上的文字层级按对比度倒推，不是把亮色值直接搬过来：
   *   primary neutral-50  #FAFAFA → 17.9:1
   *   secondary neutral-300 #D4D4D4 → 11.4:1
   *   tertiary  neutral-400 #A3A3A3 → 7.3:1
   *   placeholder neutral-400（与 tertiary 同色，占位符不与正文争层次）
   * 原来的 neutral-500（3.96:1）与 neutral-600（2.40:1）在 #121212 上读不清，
   * 表头整行尤其明显。 */
  --color-text-secondary:            var(--color-neutral-300);
  --color-text-placeholder:          var(--color-neutral-400);
  --color-foreground-icon-secondary: var(--color-neutral-500);
  --color-background-page:           var(--color-neutral-925);
  --color-background-muted:          var(--color-neutral-900);

  --color-primary-light:  color-mix(in srgb, var(--color-blue-950) 60%, transparent);
  --color-primary-border: var(--color-blue-800);

  --color-success-main:   var(--color-emerald-400);
  --color-success-bg:     color-mix(in srgb, var(--color-emerald-950) 60%, transparent);
  --color-success-border: var(--color-emerald-800);

  --color-warning-main:   var(--color-amber-400);
  --color-warning-bg:     color-mix(in srgb, var(--color-amber-950) 60%, transparent);
  --color-warning-border: var(--color-amber-800);

  --color-danger-main:    var(--color-red-400);
  --color-danger-bg:      color-mix(in srgb, var(--color-red-950) 60%, transparent);
  --color-danger-border:  var(--color-red-800);

  --color-purple-main:    var(--color-violet-300);
  --color-purple-bg:      color-mix(in srgb, var(--color-violet-900) 50%, transparent);
  --color-purple-border:  var(--color-violet-800);

  --color-orange-main:    var(--color-orange-400);
  --color-orange-bg:      color-mix(in srgb, var(--color-orange-950) 60%, transparent);
  --color-orange-border:  var(--color-orange-800);

  /* Foreground */
  --color-foreground-full:            var(--color-neutral-700);
  --color-foreground-icon-primary:    var(--color-neutral-50);
  --color-foreground-icon-hover:      var(--color-white);
  --color-foreground-icon-error:      var(--color-red-400);
  --color-foreground-icon-tertiary:   var(--color-neutral-600);
  --color-foreground-icon-quaternary: var(--color-neutral-700);
  --color-foreground-icon-disabled:   var(--color-neutral-800);
  --color-foreground-disabled:        var(--color-neutral-700);
  --color-foreground-disabled-danger: var(--color-red-400);
  --color-input-disabled-foreground:  var(--color-neutral-600);
  --color-icon-button-disabled-foreground: var(--color-neutral-500);
  --color-button-primary-disabled-foreground: var(--color-neutral-500);

  /* Text */
  --color-text-primary:  var(--color-neutral-50);
  --color-text-tertiary: var(--color-neutral-400);
  --color-text-disabled: var(--color-neutral-800);
  --color-text-error-primary: var(--color-red-400);
  --color-input-disabled-text: color-mix(in srgb, var(--color-neutral-500) 40%, transparent);

  /* Background */
  --color-background-full:              var(--color-neutral-925);
  --color-background-primary-default:   var(--color-neutral-800);
  --color-background-inner-default:     color-mix(in srgb, var(--color-neutral-700) 60%, transparent);
  --color-background-primary-hover:     color-mix(in srgb, var(--color-neutral-700) 60%, transparent);
  --color-background-primary-active:    var(--color-neutral-800);
  --color-background-primary-disabled:  var(--color-neutral-800);
  --color-input-disabled-background:    color-mix(in srgb, var(--color-neutral-800) 30%, transparent);
  --color-switch-off-chip-start:        var(--color-background-tertiary-default);
  --color-switch-off-chip-end:          var(--color-background-tertiary-default);
  --color-background-secondary-default: var(--color-neutral-900);
  --color-background-secondary-hover:   var(--color-neutral-800);
  --color-background-tertiary-default:  var(--color-neutral-800);
  --color-background-tertiary-hover:    var(--color-neutral-700);
  --color-background-tertiary-error:    color-mix(in srgb, var(--color-red-950) 60%, transparent);
  --color-background-quaternary-default: var(--color-neutral-700);
  --color-background-quaternary-hover:   var(--color-neutral-600);
  --color-background-recent-hire-role:  color-mix(in srgb, var(--color-neutral-900) 60%, transparent);
  --color-avatar-neutral-background:    var(--color-background-primary-default);
  --color-file-upload-icon-background:  var(--color-neutral-600);
  --color-file-upload-icon-foreground:  var(--color-neutral-400);
  --color-file-upload-icon-foreground-hover: var(--color-neutral-300);
  --color-stat-card-icon-background:    color-mix(in srgb, var(--color-neutral-700) 60%, transparent);
  --color-segmented-control-background:          var(--color-neutral-925);
  --color-segmented-control-selected-background: var(--color-neutral-800);
  --color-theme-toggle-sidebar-background:       var(--color-neutral-800);
  --color-theme-toggle-sidebar-selected-background: var(--color-neutral-700);
  --color-ai-chat-composer-add-background:       var(--color-neutral-700);
  --color-ai-chat-composer-add-hover-background: var(--color-neutral-600);
  --color-composer-panel-tab-background:         color-mix(in srgb, var(--color-neutral-700) 50%, transparent);
  --color-composer-panel-add-background:         var(--color-neutral-700);
  --color-composer-panel-add-hover-background:   var(--color-neutral-600);
  --color-composer-panel-tile-border:            color-mix(in srgb, var(--color-white) 14%, transparent);
  --color-composer-panel-rail-background:        color-mix(in srgb, var(--color-neutral-900) 50%, transparent);
  --color-questionnaire-key-background:          var(--color-neutral-700);
  --color-questionnaire-key-hover-background:    var(--color-neutral-600);
  --color-agent-progress-ring:                     color-mix(in srgb, var(--color-white) 50%, transparent);
  --color-button-ghost-background:                var(--color-accent-900);
  --color-button-ghost-hover:                     var(--color-accent-800);
  --color-button-ghost-active:                    var(--color-accent-700);
  --color-button-ghost-disabled:                  var(--color-neutral-800);
  --color-button-ghost-foreground:                var(--color-accent-300);
  --color-button-ghost-disabled-foreground:       var(--color-neutral-600);
  --color-dropdown-item-hover-background:        color-mix(in srgb, var(--color-neutral-700) 60%, transparent);
  --color-kbd-background:                        var(--color-neutral-700);
  --color-kbd-foreground:                        var(--color-neutral-400);
  --color-docs-file-chip-background:             color-mix(in srgb, var(--color-purple-bg) 50%, transparent);
  --color-docs-file-chip-border:                 var(--color-purple-border);
  --color-docs-file-chip-foreground:             var(--color-purple-main);
  --color-docs-code-background:                  var(--color-background-full);
  --color-docs-install-rail:                     color-mix(in srgb, var(--color-neutral-800) 60%, transparent);

  /* Dark surfaces absorb low-alpha shadows more readily than white ones.
   * Preserve the light-mode geometry and raise only the black alpha: tighter
   * contact shadows stay crisp, while higher elevations receive a restrained
   * ambient layer without introducing a grey glow. */
  --shadow-2xs: 0 1px rgb(0 0 0 / 0.16);
  --shadow-xs: 0 1px 2px 0 rgb(0 0 0 / 0.18);
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.12), 0 1px 3px 0 rgb(0 0 0 / 0.16);
  --shadow-md: 0 2px 4px -1px rgb(0 0 0 / 0.12), 0 4px 6px -1px rgb(0 0 0 / 0.18);
  --shadow-lg: 0 4px 6px -2px rgb(0 0 0 / 0.10), 0 10px 15px -3px rgb(0 0 0 / 0.18);
  --shadow-xl: 0 10px 10px -5px rgb(0 0 0 / 0.08), 0 20px 25px -5px rgb(0 0 0 / 0.20);
  --shadow-card: 0 1px 1px 0 rgb(0 0 0 / 0.14);
  --shadow-dropdown:
    0 1px 1px 0 rgb(0 0 0 / 0.14),
    0 4px 4px 0 rgb(0 0 0 / 0.10);
  --shadow-sidebar:
    0 1px 0 0 rgb(0 0 0 / 0.10),
    0 1px 12px 0 rgb(0 0 0 / 0.16),
    0 0 1px 0 rgb(0 0 0 / 0.42);
  --shadow-waitlist:
    0 0 6px 0 rgb(0 0 0 / 0.12),
    0 0 64px 0 rgb(0 0 0 / 0.22),
    0 0 1px 0 rgb(0 0 0 / 0.42),
    0 1px 12px 0 rgb(0 0 0 / 0.14),
    0 1px 0 0 rgb(0 0 0 / 0.08);

  /* Badges */
  --color-badge-neutral-background: var(--color-neutral-800);
  --color-team-menu-count-background: var(--color-neutral-700);
  --color-team-menu-count-foreground: var(--color-neutral-400);
  --color-badge-new-background: var(--color-accent-950);
  --color-badge-new-text:       var(--color-accent-400);
  --color-tab-count-selected-background: color-mix(in srgb, var(--color-accent-800) 60%, transparent);

  /* Dark status discs use /800 surfaces with /300 foregrounds so the icon
   * remains crisp without reverting to a bright pastel circle. */
  --color-notification-information-background: color-mix(in srgb, var(--color-primary-light) 50%, transparent);
  --color-notification-information-foreground: var(--color-primary-main);
  --color-notification-success-background:     color-mix(in srgb, var(--color-success-bg) 50%, transparent);
  --color-notification-success-foreground:     var(--color-success-main);
  --color-notification-error-background:       color-mix(in srgb, var(--color-danger-bg) 50%, transparent);
  --color-notification-error-foreground:       var(--color-danger-main);
  --color-notification-center-background:      var(--color-neutral-900);

  /* Borders and separators */
  --color-border-card:             var(--color-neutral-600);
  --color-border-button-default:   var(--color-neutral-700);
  --color-border-button-hover:     var(--color-neutral-500);
  --color-border-button-active:    var(--color-neutral-600);
  --color-border-button-white:     var(--color-zinc-800);
  --color-border-error-default:    var(--color-red-400);
  --color-border-checkbox-default: var(--color-neutral-700);
  --color-border-checkbox-hover:   var(--color-neutral-500);
  --color-border-checkbox-active:  var(--color-neutral-500);
  --color-border-component-detail-container: var(--color-neutral-800);
  --color-border-ai-profile-card:             var(--color-neutral-800);
  --color-border-table:            var(--color-neutral-800);
  --color-border-button-group:     color-mix(in srgb, var(--color-neutral-600) 60%, transparent);
  --color-border-sidebar-profile-hover: var(--color-neutral-600);
  --color-separator-border:        var(--color-neutral-800);
  --color-separator-border-strong: color-mix(in srgb, var(--color-neutral-700) 60%, transparent);

  /* Figma's dark table status pairs. */
  --color-status-lime-background:   color-mix(in srgb, var(--color-success-bg) 60%, transparent);
  --color-status-lime-text:         var(--color-success-main);
  --color-status-yellow-background: color-mix(in srgb, var(--color-warning-bg) 60%, transparent);
  --color-status-yellow-text:       var(--color-warning-main);
  --color-status-rose-background:   color-mix(in srgb, var(--color-danger-bg) 60%, transparent);
  --color-status-rose-text:         var(--color-danger-main);
  --color-status-cyan-background:   color-mix(in srgb, var(--color-cyan-950) 60%, transparent);
  --color-status-cyan-text:         var(--color-cyan-400);
  --color-status-blue-background:   color-mix(in srgb, var(--color-primary-light) 60%, transparent);
  --color-status-blue-text:         var(--color-primary-main);
  --color-status-purple-background: color-mix(in srgb, var(--color-purple-bg) 50%, transparent);
  --color-status-purple-text:       var(--color-purple-main);
  --color-status-dot-green-halo:    color-mix(in srgb, var(--color-green-800) 40%, transparent);
  --color-status-dot-yellow-halo:   color-mix(in srgb, var(--color-warning-border) 40%, transparent);
  --color-status-dot-indigo-halo:   color-mix(in srgb, var(--color-indigo-800) 40%, transparent);

  --color-date-range-background:      var(--color-accent-950);
  --color-date-range-edge-background: var(--color-accent-800);

  --color-pill-tab-blue-selected-background: color-mix(in srgb, var(--color-accent-950) 60%, transparent);
  --color-pill-tab-blue-hover-background: var(--color-neutral-800);

  /* Calendar event families share the same dark-mode depth/contrast recipe. */
  --color-calendar-event-blue-background:    var(--color-blue-950);
  --color-calendar-event-blue-title:         var(--color-blue-300);
  --color-calendar-event-blue-time:          var(--color-blue-300);
  --color-calendar-event-pink-background:    var(--color-pink-950);
  --color-calendar-event-pink-title:         var(--color-pink-300);
  --color-calendar-event-pink-time:          var(--color-pink-300);
  --color-calendar-event-purple-background:  var(--color-violet-950);
  --color-calendar-event-purple-title:       var(--color-violet-300);
  --color-calendar-event-purple-time:        var(--color-violet-300);
  --color-calendar-event-lime-background:    var(--color-emerald-950);
  --color-calendar-event-lime-title:         var(--color-emerald-300);
  --color-calendar-event-lime-time:          var(--color-emerald-300);
  --color-calendar-event-emerald-background: var(--color-emerald-950);
  --color-calendar-event-emerald-title:      var(--color-emerald-300);
  --color-calendar-event-emerald-time:       var(--color-emerald-300);

  /* Disabled primary CTA: dark, low-emphasis fill with readable muted text. */
  --gradient-button-primary-disabled: linear-gradient(
    180deg,
    var(--color-neutral-700) 0%,
    var(--color-neutral-800) 100%
  );
  --gradient-button-danger-disabled: linear-gradient(
    180deg,
    var(--color-red-900) 0%,
    var(--color-red-950) 100%
  );

  /* Neutral graph structure; categorical and status colors stay unchanged. */
  --color-chart-track:   var(--color-neutral-800);
  --color-chart-cursor:  var(--color-neutral-700);
  --color-chart-neutral: var(--color-neutral-800);
  --color-chart-agents-bar:        var(--color-purple-500);
  --color-chart-agents-bar-active: var(--color-purple-600);
}

/* Non-default accents (data-accent set by the accent engine) can land on a
 * /950 that glows too loudly against the dark sidebar; halve the NEW badge
 * fill there. Light mode keeps the solid /100 surface. */
.dark[data-accent] {
  --color-badge-new-background: color-mix(in srgb, var(--color-accent-950) 50%, transparent);
}

/* Re-export semantic tokens as Tailwind utilities. The \`inline\` form means
 * Tailwind reads the *current* computed value of the variable, so light↔dark
 * flips work without rebuild. */
@theme inline {
  --color-foreground-full:            var(--color-foreground-full);
  --color-foreground-icon-primary:    var(--color-foreground-icon-primary);
  --color-foreground-icon-hover:      var(--color-foreground-icon-hover);
  --color-foreground-icon-secondary:  var(--color-foreground-icon-secondary);
  --color-foreground-icon-tertiary:   var(--color-foreground-icon-tertiary);
  --color-foreground-icon-quaternary: var(--color-foreground-icon-quaternary);
  --color-foreground-icon-error:      var(--color-foreground-icon-error);
  --color-foreground-icon-disabled:   var(--color-foreground-icon-disabled);
  --color-foreground-disabled:        var(--color-foreground-disabled);
  --color-foreground-disabled-danger: var(--color-foreground-disabled-danger);
  --color-input-disabled-foreground:  var(--color-input-disabled-foreground);
  --color-icon-button-disabled-foreground: var(--color-icon-button-disabled-foreground);
  --color-button-primary-disabled-foreground: var(--color-button-primary-disabled-foreground);

  --color-text-primary:         var(--color-text-primary);
  --color-text-secondary:       var(--color-text-secondary);
  --color-text-tertiary:        var(--color-text-tertiary);
  --color-text-disabled:        var(--color-text-disabled);
  --color-text-disabled-danger: var(--color-text-disabled-danger);
  --color-text-placeholder:     var(--color-text-placeholder);
  --color-text-error-primary:   var(--color-text-error-primary);
  --color-input-disabled-text:  var(--color-input-disabled-text);
  --color-text-white:           var(--color-text-white);

  --color-background-full:              var(--color-background-full);
  --color-background-primary-default:   var(--color-background-primary-default);
  --color-background-inner-default:     var(--color-background-inner-default);
  --color-background-primary-hover:     var(--color-background-primary-hover);
  --color-background-primary-active:    var(--color-background-primary-active);
  --color-background-primary-disabled:  var(--color-background-primary-disabled);
  --color-input-disabled-background:    var(--color-input-disabled-background);
  --color-background-secondary-default: var(--color-background-secondary-default);
  --color-background-secondary-hover:   var(--color-background-secondary-hover);
  --color-background-tertiary-default:  var(--color-background-tertiary-default);
  --color-background-tertiary-hover:    var(--color-background-tertiary-hover);
  --color-background-tertiary-error:    var(--color-background-tertiary-error);
  --color-background-recent-hire-role:  var(--color-background-recent-hire-role);
  --color-avatar-neutral-background:    var(--color-avatar-neutral-background);
  --color-background-quaternary-default: var(--color-background-quaternary-default);
  --color-background-quaternary-hover:   var(--color-background-quaternary-hover);
  --color-background-quaternary-error:   var(--color-background-quaternary-error);
  --color-file-upload-icon-background:   var(--color-file-upload-icon-background);
  --color-file-upload-icon-foreground:   var(--color-file-upload-icon-foreground);
  --color-file-upload-icon-foreground-hover: var(--color-file-upload-icon-foreground-hover);

  --color-border-card:             var(--color-border-card);
  --color-border-button-default:   var(--color-border-button-default);
  --color-border-button-hover:     var(--color-border-button-hover);
  --color-border-button-active:    var(--color-border-button-active);
  --color-border-button-white:     var(--color-border-button-white);
  --color-border-error-default:    var(--color-border-error-default);
  --color-border-checkbox-default: var(--color-border-checkbox-default);
  --color-border-checkbox-hover:   var(--color-border-checkbox-hover);
  --color-border-checkbox-active:  var(--color-border-checkbox-active);
  --color-border-checkbox-white:   var(--color-border-checkbox-white);
  --color-border-component-detail-container: var(--color-border-component-detail-container);
  --color-border-ai-profile-card:             var(--color-border-ai-profile-card);
  --color-border-table:            var(--color-border-table);
  --color-border-button-group:     var(--color-border-button-group);
  --color-border-sidebar-profile-hover: var(--color-border-sidebar-profile-hover);
  --color-separator-border:        var(--color-separator-border);
  --color-separator-border-strong: var(--color-separator-border-strong);
  --color-border-focus-ring:       var(--color-border-focus-ring);

  --color-state-success-text: var(--color-state-success-text);
  --color-state-success-base: var(--color-state-success-base);
  --color-control-indicator-background:        var(--color-control-indicator-background);
  --color-control-indicator-background-subtle: var(--color-control-indicator-background-subtle);
  --color-switch-off-chip-start:                var(--color-switch-off-chip-start);
  --color-switch-off-chip-end:                  var(--color-switch-off-chip-end);
  --color-switch-on-chip-start:                 var(--color-switch-on-chip-start);
  --color-switch-on-chip-end:                   var(--color-switch-on-chip-end);
  --color-stat-card-icon-background:            var(--color-stat-card-icon-background);
  --color-segmented-control-background:          var(--color-segmented-control-background);
  --color-segmented-control-selected-background: var(--color-segmented-control-selected-background);
  --color-theme-toggle-sidebar-background:       var(--color-theme-toggle-sidebar-background);
  --color-theme-toggle-sidebar-selected-background: var(--color-theme-toggle-sidebar-selected-background);
  --color-ai-chat-composer-add-background:       var(--color-ai-chat-composer-add-background);
  --color-ai-chat-composer-add-hover-background: var(--color-ai-chat-composer-add-hover-background);
  --color-composer-panel-tab-background:         var(--color-composer-panel-tab-background);
  --color-composer-panel-add-background:         var(--color-composer-panel-add-background);
  --color-composer-panel-add-hover-background:   var(--color-composer-panel-add-hover-background);
  --color-composer-panel-tile-border:            var(--color-composer-panel-tile-border);
  --color-composer-panel-rail-background:        var(--color-composer-panel-rail-background);
  --color-questionnaire-key-background:          var(--color-questionnaire-key-background);
  --color-questionnaire-key-hover-background:    var(--color-questionnaire-key-hover-background);
  --color-agent-progress-ring:                     var(--color-agent-progress-ring);
  --color-button-ghost-background:                var(--color-button-ghost-background);
  --color-button-ghost-hover:                     var(--color-button-ghost-hover);
  --color-button-ghost-active:                    var(--color-button-ghost-active);
  --color-button-ghost-disabled:                  var(--color-button-ghost-disabled);
  --color-button-ghost-foreground:                var(--color-button-ghost-foreground);
  --color-button-ghost-disabled-foreground:       var(--color-button-ghost-disabled-foreground);
  --color-dropdown-item-hover-background:        var(--color-dropdown-item-hover-background);
  --color-kbd-background:                        var(--color-kbd-background);
  --color-kbd-foreground:                        var(--color-kbd-foreground);
  --color-docs-file-chip-background:             var(--color-docs-file-chip-background);
  --color-docs-file-chip-border:                 var(--color-docs-file-chip-border);
  --color-docs-file-chip-foreground:             var(--color-docs-file-chip-foreground);
  --color-docs-command-accent:                    var(--color-docs-command-accent);
  --color-docs-code-background:                   var(--color-docs-code-background);
  --color-docs-install-rail:                      var(--color-docs-install-rail);
  --color-badge-neutral-background: var(--color-badge-neutral-background);
  --color-team-menu-count-background: var(--color-team-menu-count-background);
  --color-team-menu-count-foreground: var(--color-team-menu-count-foreground);
  --color-badge-new-background: var(--color-badge-new-background);
  --color-badge-new-text:       var(--color-badge-new-text);
  --color-tab-count-selected-background: var(--color-tab-count-selected-background);
  --color-pill-tab-blue-selected-background: var(--color-pill-tab-blue-selected-background);
  --color-pill-tab-blue-hover-background: var(--color-pill-tab-blue-hover-background);
  --color-notification-information-background: var(--color-notification-information-background);
  --color-notification-information-foreground: var(--color-notification-information-foreground);
  --color-notification-success-background:     var(--color-notification-success-background);
  --color-notification-success-foreground:     var(--color-notification-success-foreground);
  --color-notification-error-background:       var(--color-notification-error-background);
  --color-notification-error-foreground:       var(--color-notification-error-foreground);
  --color-notification-center-background:      var(--color-notification-center-background);
  --color-status-lime-background:   var(--color-status-lime-background);
  --color-status-lime-text:         var(--color-status-lime-text);
  --color-status-yellow-background: var(--color-status-yellow-background);
  --color-status-yellow-text:       var(--color-status-yellow-text);
  --color-status-rose-background:   var(--color-status-rose-background);
  --color-status-rose-text:         var(--color-status-rose-text);
  --color-status-cyan-background:   var(--color-status-cyan-background);
  --color-status-cyan-text:         var(--color-status-cyan-text);
  --color-status-blue-background:   var(--color-status-blue-background);
  --color-status-blue-text:         var(--color-status-blue-text);
  --color-status-purple-background: var(--color-status-purple-background);
  --color-status-purple-text:       var(--color-status-purple-text);
  --color-status-dot-green-halo:    var(--color-status-dot-green-halo);
  --color-status-dot-yellow-halo:   var(--color-status-dot-yellow-halo);
  --color-status-dot-indigo-halo:   var(--color-status-dot-indigo-halo);
  --color-date-range-background:      var(--color-date-range-background);
  --color-date-range-edge-background: var(--color-date-range-edge-background);
  --color-calendar-event-blue-background:    var(--color-calendar-event-blue-background);
  --color-calendar-event-blue-title:         var(--color-calendar-event-blue-title);
  --color-calendar-event-blue-time:          var(--color-calendar-event-blue-time);
  --color-calendar-event-pink-background:    var(--color-calendar-event-pink-background);
  --color-calendar-event-pink-title:         var(--color-calendar-event-pink-title);
  --color-calendar-event-pink-time:          var(--color-calendar-event-pink-time);
  --color-calendar-event-purple-background:  var(--color-calendar-event-purple-background);
  --color-calendar-event-purple-title:       var(--color-calendar-event-purple-title);
  --color-calendar-event-purple-time:        var(--color-calendar-event-purple-time);
  --color-calendar-event-lime-background:    var(--color-calendar-event-lime-background);
  --color-calendar-event-lime-title:         var(--color-calendar-event-lime-title);
  --color-calendar-event-lime-time:          var(--color-calendar-event-lime-time);
  --color-calendar-event-emerald-background: var(--color-calendar-event-emerald-background);
  --color-calendar-event-emerald-title:      var(--color-calendar-event-emerald-title);
  --color-calendar-event-emerald-time:       var(--color-calendar-event-emerald-time);

  --color-text-error-placeholder: var(--color-text-error-placeholder);

  --color-chart-track:    var(--color-chart-track);
  --color-chart-cursor:   var(--color-chart-cursor);
  --color-chart-neutral:  var(--color-chart-neutral);
  --color-chart-1:        var(--color-chart-1);
  --color-chart-1-active: var(--color-chart-1-active);
  --color-chart-2:        var(--color-chart-2);
  --color-chart-2-active: var(--color-chart-2-active);
  --color-chart-3:        var(--color-chart-3);
  --color-chart-3-active: var(--color-chart-3-active);
  --color-chart-4:        var(--color-chart-4);
  --color-chart-4-active: var(--color-chart-4-active);
  --color-chart-5:        var(--color-chart-5);
  --color-chart-5-active: var(--color-chart-5-active);
  --color-chart-6:        var(--color-chart-6);
  --color-chart-6-active: var(--color-chart-6-active);
  --color-chart-7:        var(--color-chart-7);
  --color-chart-7-active: var(--color-chart-7-active);
  --color-chart-8:        var(--color-chart-8);
  --color-chart-8-active: var(--color-chart-8-active);
  --color-chart-9:        var(--color-chart-9);
  --color-chart-9-active: var(--color-chart-9-active);
  --color-chart-agents-bar:        var(--color-chart-agents-bar);
  --color-chart-agents-bar-active: var(--color-chart-agents-bar-active);
  --color-primary-main: var(--color-primary-main);
  --color-primary-hover: var(--color-primary-hover);
  --color-primary-light: var(--color-primary-light);
  --color-primary-border: var(--color-primary-border);
  --color-success-main: var(--color-success-main);
  --color-success-bg: var(--color-success-bg);
  --color-success-border: var(--color-success-border);
  --color-warning-main: var(--color-warning-main);
  --color-warning-bg: var(--color-warning-bg);
  --color-warning-border: var(--color-warning-border);
  --color-danger-main: var(--color-danger-main);
  --color-danger-bg: var(--color-danger-bg);
  --color-danger-border: var(--color-danger-border);
  --color-purple-main: var(--color-purple-main);
  --color-purple-bg: var(--color-purple-bg);
  --color-purple-border: var(--color-purple-border);
  --color-orange-main: var(--color-orange-main);
  --color-orange-bg: var(--color-orange-bg);
  --color-orange-border: var(--color-orange-border);
  --color-background-page: var(--color-background-page);
  --color-background-muted: var(--color-background-muted);
}

/* ---------------------------------------------------------------------------
 * Component utilities — Buttons
 *
 * Each variant collapses the four interactive states (default / hover / active
 * / disabled) into a single class. Use them on the component:
 *
 *   <button class="bg-button-primary">…</button>
 *   <button class="bg-button-danger">…</button>
 *
 * Smooth default→hover transition trick:
 *   CSS can't interpolate \`background-image\`, so swapping gradients on :hover
 *   would snap. Instead we keep the *default* gradient on the element and
 *   layer the *hover* gradient on a \`::before\` pseudo-element whose opacity
 *   fades 0→1 over \`--button-transition-ms\`. Active/disabled gradients still
 *   swap instantly (we hide the pseudo to reveal them).
 *
 * Stacking: \`isolation: isolate\` keeps the pseudo behind the button's text
 * and icons (z-index -1) while staying above the element's own background.
 * \`border-radius: inherit\` + \`overflow: hidden\` keeps it within the rounded
 * corners.
 * --------------------------------------------------------------------------- */
@theme {
  --button-transition-ms: 150ms;
  --input-transition-ms:  150ms;
}

/* Keep color feedback quick while the physical press motion remains soft.
 * The transform uses a shorter duration on press and the slower duration only
 * when returning to rest, so hover styles never inherit the 700ms timing. */
@utility button-press-motion {
  transition:
    background-color var(--button-transition-ms) ease,
    border-color var(--button-transition-ms) ease,
    box-shadow var(--button-transition-ms) ease,
    color var(--button-transition-ms) ease,
    transform 420ms cubic-bezier(0.4, 0, 0.2, 1);

  &:active:not(:disabled):not([aria-disabled="true"]) {
    transform: scale(0.98);
    transition-duration: 150ms, 150ms, 150ms, 150ms, 220ms;
  }

  &:disabled,
  &[aria-disabled="true"] {
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    transform: none;
  }
}

@utility bg-button-primary {
  position: relative;
  isolation: isolate;
  background-image: var(--gradient-button-primary-default);

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    border-radius: inherit;
    background-image: var(--gradient-button-primary-hover);
    opacity: 0;
    transition: opacity var(--button-transition-ms) ease;
  }
  &:hover:not(:disabled):not([aria-disabled="true"])::before {
    opacity: 1;
  }
  &:active:not(:disabled):not([aria-disabled="true"]) {
    background-image: var(--gradient-button-primary-active);
  }
  &:active:not(:disabled):not([aria-disabled="true"])::before {
    opacity: 0;
  }
  &:disabled,
  &[aria-disabled="true"] {
    background-image: var(--gradient-button-primary-disabled);
  }
  &:disabled::before,
  &[aria-disabled="true"]::before {
    display: none;
  }
}

@utility bg-button-danger {
  position: relative;
  isolation: isolate;
  background-image: var(--gradient-button-danger-default);

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    border-radius: inherit;
    background-image: var(--gradient-button-danger-hover);
    opacity: 0;
    transition: opacity var(--button-transition-ms) ease;
  }
  &:hover:not(:disabled):not([aria-disabled="true"])::before {
    opacity: 1;
  }
  &:active:not(:disabled):not([aria-disabled="true"]) {
    background-image: var(--gradient-button-danger-active);
  }
  &:active:not(:disabled):not([aria-disabled="true"])::before {
    opacity: 0;
  }
  &:disabled,
  &[aria-disabled="true"] {
    background-image: var(--gradient-button-danger-disabled);
  }
  &:disabled::before,
  &[aria-disabled="true"]::before {
    display: none;
  }
}



/* ---------------------------------------------------------------------------
 * QiguanUI typography
 *
 * Type ramp from Figma → text styles. Each style registers a Tailwind v4
 * text utility — \`text-{name}\` applies font-size + line-height + letter-spacing
 * + font-weight in one go.
 *
 * Family: Inter for the whole ramp. (The Figma export marks Large Title /
 * Regular as "Inter Display"; we map everything to Inter for consistency since
 * Inter ships a variable optical-size axis. Flag if a true Inter Display load
 * is needed.)
 *
 * Weight mapping (mirrors Figma variables — font/weight/*):
 *   Regular   = 400
 *   Medium    = 500
 *   Semibold  = 600  (Figma variable font/weight/semibold = 600)
 *   Bold      = 700
 *
 * Naming: \`<family>-<weight>\` in lowercase kebab — e.g. \`text-body-medium\`,
 * \`text-title-1-semibold\`, \`text-caption-2-bold\`.
 * --------------------------------------------------------------------------- */

@theme {
  /* ===== Large Title — 64 / 80 ============================================= */
  --text-large-title-regular: 4rem;
  --text-large-title-regular--line-height: 5rem;
  --text-large-title-regular--letter-spacing: 0;
  --text-large-title-regular--font-weight: 400;
  --text-large-title-medium: 4rem;
  --text-large-title-medium--line-height: 5rem;
  --text-large-title-medium--letter-spacing: 0;
  --text-large-title-medium--font-weight: 500;
  --text-large-title-semibold: 4rem;
  --text-large-title-semibold--line-height: 5rem;
  --text-large-title-semibold--letter-spacing: 0;
  --text-large-title-semibold--font-weight: 600;
  --text-large-title-bold: 4rem;
  --text-large-title-bold--line-height: 5rem;
  --text-large-title-bold--letter-spacing: 0;
  --text-large-title-bold--font-weight: 700;

  /* ===== Display 1 — 56 / 72 =============================================== */
  --text-display-1-regular: 3.5rem;
  --text-display-1-regular--line-height: 4.5rem;
  --text-display-1-regular--letter-spacing: 0;
  --text-display-1-regular--font-weight: 400;
  --text-display-1-medium: 3.5rem;
  --text-display-1-medium--line-height: 4.5rem;
  --text-display-1-medium--letter-spacing: 0;
  --text-display-1-medium--font-weight: 500;
  --text-display-1-semibold: 3.5rem;
  --text-display-1-semibold--line-height: 4.5rem;
  --text-display-1-semibold--letter-spacing: 0;
  --text-display-1-semibold--font-weight: 600;
  --text-display-1-bold: 3.5rem;
  --text-display-1-bold--line-height: 4.5rem;
  --text-display-1-bold--letter-spacing: 0;
  --text-display-1-bold--font-weight: 700;

  /* ===== Display 2 — 48 / 64 =============================================== */
  --text-display-2-regular: 3rem;
  --text-display-2-regular--line-height: 4rem;
  --text-display-2-regular--letter-spacing: 0;
  --text-display-2-regular--font-weight: 400;
  --text-display-2-medium: 3rem;
  --text-display-2-medium--line-height: 4rem;
  --text-display-2-medium--letter-spacing: 0;
  --text-display-2-medium--font-weight: 500;
  --text-display-2-semibold: 3rem;
  --text-display-2-semibold--line-height: 4rem;
  --text-display-2-semibold--letter-spacing: 0;
  --text-display-2-semibold--font-weight: 600;
  --text-display-2-bold: 3rem;
  --text-display-2-bold--line-height: 4rem;
  --text-display-2-bold--letter-spacing: 0;
  --text-display-2-bold--font-weight: 700;

  /* ===== Display 3 — 40 / 54 =============================================== */
  --text-display-3-regular: 2.5rem;
  --text-display-3-regular--line-height: 3.375rem;
  --text-display-3-regular--letter-spacing: 0;
  --text-display-3-regular--font-weight: 400;
  --text-display-3-medium: 2.5rem;
  --text-display-3-medium--line-height: 3.375rem;
  --text-display-3-medium--letter-spacing: 0;
  --text-display-3-medium--font-weight: 500;
  --text-display-3-semibold: 2.5rem;
  --text-display-3-semibold--line-height: 3.375rem;
  --text-display-3-semibold--letter-spacing: 0;
  --text-display-3-semibold--font-weight: 600;
  --text-display-3-bold: 2.5rem;
  --text-display-3-bold--line-height: 3.375rem;
  --text-display-3-bold--letter-spacing: 0;
  --text-display-3-bold--font-weight: 700;

  /* ===== Display 4 — 32 / 44 =============================================== */
  --text-display-4-regular: 2rem;
  --text-display-4-regular--line-height: 2.75rem;
  --text-display-4-regular--letter-spacing: 0;
  --text-display-4-regular--font-weight: 400;
  --text-display-4-medium: 2rem;
  --text-display-4-medium--line-height: 2.75rem;
  --text-display-4-medium--letter-spacing: 0;
  --text-display-4-medium--font-weight: 500;
  --text-display-4-semibold: 2rem;
  --text-display-4-semibold--line-height: 2.75rem;
  --text-display-4-semibold--letter-spacing: 0;
  --text-display-4-semibold--font-weight: 600;
  --text-display-4-bold: 2rem;
  --text-display-4-bold--line-height: 2.75rem;
  --text-display-4-bold--letter-spacing: 0;
  --text-display-4-bold--font-weight: 700;

  /* ===== Title 1 — 24 / 34 ================================================= */
  --text-title-1-regular: 1.5rem;
  --text-title-1-regular--line-height: 2.125rem;
  --text-title-1-regular--letter-spacing: 0;
  --text-title-1-regular--font-weight: 400;
  --text-title-1-medium: 1.5rem;
  --text-title-1-medium--line-height: 2.125rem;
  --text-title-1-medium--letter-spacing: 0;
  --text-title-1-medium--font-weight: 500;
  --text-title-1-semibold: 1.5rem;
  --text-title-1-semibold--line-height: 2.125rem;
  --text-title-1-semibold--letter-spacing: 0;
  --text-title-1-semibold--font-weight: 600;
  --text-title-1-bold: 1.5rem;
  --text-title-1-bold--line-height: 2.125rem;
  --text-title-1-bold--letter-spacing: 0;
  --text-title-1-bold--font-weight: 700;

  /* ===== Title 2 — 20 / 26 ================================================= */
  --text-title-2-regular: 1.25rem;
  --text-title-2-regular--line-height: 1.625rem;
  --text-title-2-regular--letter-spacing: 0;
  --text-title-2-regular--font-weight: 400;
  --text-title-2-medium: 1.25rem;
  --text-title-2-medium--line-height: 1.625rem;
  --text-title-2-medium--letter-spacing: 0;
  --text-title-2-medium--font-weight: 500;
  --text-title-2-semibold: 1.25rem;
  --text-title-2-semibold--line-height: 1.625rem;
  --text-title-2-semibold--letter-spacing: 0;
  --text-title-2-semibold--font-weight: 600;
  --text-title-2-bold: 1.25rem;
  --text-title-2-bold--line-height: 1.625rem;
  --text-title-2-bold--letter-spacing: 0;
  --text-title-2-bold--font-weight: 700;

  /* ===== Title 3 — 18 / 24-26 ============================================== */
  --text-title-3-regular: 1.125rem;
  --text-title-3-regular--line-height: 1.5rem;     /* 24 per Figma */
  --text-title-3-regular--letter-spacing: 0;
  --text-title-3-regular--font-weight: 400;
  --text-title-3-medium: 1.125rem;
  --text-title-3-medium--line-height: 1.625rem;    /* 26 per Figma */
  --text-title-3-medium--letter-spacing: 0;
  --text-title-3-medium--font-weight: 500;
  --text-title-3-semibold: 1.125rem;
  --text-title-3-semibold--line-height: 1.625rem;
  --text-title-3-semibold--letter-spacing: 0;
  --text-title-3-semibold--font-weight: 600;
  --text-title-3-bold: 1.125rem;
  --text-title-3-bold--line-height: 1.625rem;
  --text-title-3-bold--letter-spacing: 0;
  --text-title-3-bold--font-weight: 700;

  /* ===== Headline — 16 / 22 ================================================ */
  --text-headline-regular: 1rem;
  --text-headline-regular--line-height: 1.375rem;
  --text-headline-regular--letter-spacing: 0;
  --text-headline-regular--font-weight: 400;
  --text-headline-medium: 1rem;
  --text-headline-medium--line-height: 1.375rem;
  --text-headline-medium--letter-spacing: 0;
  --text-headline-medium--font-weight: 500;
  --text-headline-semibold: 1rem;
  --text-headline-semibold--line-height: 1.375rem;
  --text-headline-semibold--letter-spacing: 0;
  --text-headline-semibold--font-weight: 600;
  --text-headline-bold: 1rem;
  --text-headline-bold--line-height: 1.375rem;
  --text-headline-bold--letter-spacing: 0;
  --text-headline-bold--font-weight: 700;

  /* ===== Body — 14 / 20 ==================================================== */
  --text-body-regular: 0.875rem;
  --text-body-regular--line-height: 1.25rem;
  --text-body-regular--letter-spacing: 0;
  --text-body-regular--font-weight: 400;
  --text-body-medium: 0.875rem;
  --text-body-medium--line-height: 1.25rem;
  --text-body-medium--letter-spacing: 0;
  --text-body-medium--font-weight: 500;
  --text-body-semibold: 0.875rem;
  --text-body-semibold--line-height: 1.25rem;
  --text-body-semibold--letter-spacing: 0;
  --text-body-semibold--font-weight: 600;
  --text-body-bold: 0.875rem;
  --text-body-bold--line-height: 1.25rem;
  --text-body-bold--letter-spacing: 0;
  --text-body-bold--font-weight: 700;

  /* ===== Body 2 — 13 / 18 ================================================== */
  --text-body-2-regular: 0.8125rem;
  --text-body-2-regular--line-height: 1.125rem;
  --text-body-2-regular--letter-spacing: 0;
  --text-body-2-regular--font-weight: 400;
  --text-body-2-medium: 0.8125rem;
  --text-body-2-medium--line-height: 1.125rem;
  --text-body-2-medium--letter-spacing: 0;
  --text-body-2-medium--font-weight: 500;
  --text-body-2-semibold: 0.8125rem;
  --text-body-2-semibold--line-height: 1.125rem;
  --text-body-2-semibold--letter-spacing: 0;
  --text-body-2-semibold--font-weight: 600;
  --text-body-2-bold: 0.8125rem;
  --text-body-2-bold--line-height: 1.125rem;
  --text-body-2-bold--letter-spacing: 0;
  --text-body-2-bold--font-weight: 700;

  /* ===== Caption 1 — 12 / 16 (tracking 0.15) =============================== */
  --text-caption-1-regular: 0.75rem;
  --text-caption-1-regular--line-height: 1rem;
  --text-caption-1-regular--letter-spacing: 0.15px;
  --text-caption-1-regular--font-weight: 400;
  --text-caption-1-medium: 0.75rem;
  --text-caption-1-medium--line-height: 1rem;
  --text-caption-1-medium--letter-spacing: 0.15px;
  --text-caption-1-medium--font-weight: 500;
  --text-caption-1-semibold: 0.75rem;
  --text-caption-1-semibold--line-height: 1rem;
  --text-caption-1-semibold--letter-spacing: 0.15px;
  --text-caption-1-semibold--font-weight: 600;
  --text-caption-1-bold: 0.75rem;
  --text-caption-1-bold--line-height: 1rem;
  --text-caption-1-bold--letter-spacing: 0.15px;
  --text-caption-1-bold--font-weight: 700;

  /* ===== Caption 2 — 11 / 15 (tracking 0.2) ================================ */
  --text-caption-2-regular: 0.6875rem;
  --text-caption-2-regular--line-height: 0.9375rem;
  --text-caption-2-regular--letter-spacing: 0.2px;
  --text-caption-2-regular--font-weight: 400;
  --text-caption-2-medium: 0.6875rem;
  --text-caption-2-medium--line-height: 0.9375rem;
  --text-caption-2-medium--letter-spacing: 0.2px;
  --text-caption-2-medium--font-weight: 500;
  --text-caption-2-semibold: 0.6875rem;
  --text-caption-2-semibold--line-height: 0.9375rem;
  --text-caption-2-semibold--letter-spacing: 0.2px;
  --text-caption-2-semibold--font-weight: 600;
  --text-caption-2-bold: 0.6875rem;
  --text-caption-2-bold--line-height: 0.9375rem;
  --text-caption-2-bold--letter-spacing: 0.2px;
  --text-caption-2-bold--font-weight: 700;
}


/* ---------------------------------------------------------------------------
 * 组件级样式：表格、固定列、骨架、进度扫光、上传错位字、勾选动画
 *
 * 手写 CSS，不在 theme.css 里 —— react-aria 的集合组件不能包一层，
 * 样式只能挂在它渲染出的原生元素上。
 * --------------------------------------------------------------------------- */

.dark .shadow-2xs {
  --tw-shadow: var(--shadow-2xs);
}

.dark .shadow-xs {
  --tw-shadow: var(--shadow-xs);
}

.dark .shadow-sm {
  --tw-shadow: var(--shadow-sm);
}

.dark .shadow-md {
  --tw-shadow: var(--shadow-md);
}

.dark .shadow-lg {
  --tw-shadow: var(--shadow-lg);
}

.dark .shadow-xl {
  --tw-shadow: var(--shadow-xl);
}

.dark .shadow-card {
  --tw-shadow: var(--shadow-card);
}

.dark .shadow-dropdown {
  --tw-shadow: var(--shadow-dropdown);
}

.dark .shadow-sidebar {
  --tw-shadow: var(--shadow-sidebar);
}

.dark .shadow-waitlist {
  --tw-shadow: var(--shadow-waitlist);
}

.t-stagger {
  --stagger-dur: 500ms;
  --stagger-distance: 12px;
  --stagger-stagger: 40ms;
  --stagger-blur: 3px;
  --stagger-ease: cubic-bezier(0.22, 1, 0.36, 1);
}

.t-stagger-line {
  opacity: 0;
  transform: translateY(var(--stagger-distance));
  filter: blur(var(--stagger-blur));
  transition:
    opacity var(--stagger-dur) var(--stagger-ease),
    transform var(--stagger-dur) var(--stagger-ease),
    filter var(--stagger-dur) var(--stagger-ease);
  will-change: transform, opacity, filter;
}

.t-stagger-line--2 {
  transition-delay: var(--stagger-stagger);
}

.t-stagger-line--3 {
  transition-delay: calc(var(--stagger-stagger) * 2);
}

.t-stagger.is-shown .t-stagger-line {
  opacity: 1;
  transform: translateY(0);
  filter: blur(0);
}

.t-stagger.is-hiding .t-stagger-line {
  opacity: 0;
  transform: translateY(0);
  filter: blur(0);
  transition:
    opacity 200ms ease,
    transform 0s linear,
    filter 0s linear;
  transition-delay: 0s;
}

@media (prefers-reduced-motion: reduce) {
  .t-stagger-line {
    transition: none !important;
  }
}

@keyframes check-draw {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}

.animate-check-draw {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: check-draw 200ms cubic-bezier(0.65, 0, 0.35, 1) forwards;
}

@media (prefers-reduced-motion: reduce) {
  .animate-check-draw {
    animation: none;
    stroke-dashoffset: 0;
  }
}

.bui-table {
  @apply w-full text-left;
  
  border-collapse: separate;
  border-spacing: 0;
}

.bui-table th {
  @apply px-2.5 py-2.5 align-middle text-body-medium text-text-tertiary whitespace-nowrap outline-none;
  background-color: var(--color-background-secondary-default);
  border-top: 1px solid var(--color-separator-border);
  border-bottom: 1px solid var(--color-separator-border);
  transition: padding 200ms ease, font-size 200ms ease;
}

.bui-table td {
  @apply px-2.5 py-2.5 align-middle text-body-medium text-text-primary outline-none;
  transition: padding 200ms ease, font-size 200ms ease;
}

.bui-table tbody tr:not(:last-child) > td {
  border-bottom: 1px solid var(--color-separator-border);
}

.bui-table tbody tr {
  @apply transition-colors duration-150;
  
  background-color: var(--color-background-primary-default);
}

.bui-table tbody tr[data-focus-visible] {
  @apply ring-2 ring-inset ring-border-focus-ring;
}

.bui-table tbody tr[data-selection-mode][data-hovered] {
  background-color: var(--color-background-secondary-hover);
}

.bui-table tbody tr[data-selection-mode][data-selected] {
  background-color: var(--color-accent-50);
}

.bui-sticky-col {
  position: sticky;
  right: 0;
  z-index: 1;
  background-color: inherit;
  border-left: 1px solid var(--color-separator-border);
}

.bui-sticky-col-head {
  z-index: 2;
}

/* 窄屏下表格本身就要横滑，再压一列固定操作列只会盖住相邻列。 */
@media (max-width: 1023px) {
  .bui-sticky-col {
    position: static;
    border-left: 0;
  }
}

.bui-table.bui-table-sm th,
.bui-table.bui-table-sm td {
  @apply px-2.5 py-1.5 text-body-2-medium;
}

@keyframes bui-progress-sweep {
  from {
    translate: -100% 0;
  }

  to {
    translate: 250% 0;
  }
}

.bui-skeleton {
  --bui-skeleton-line: rgb(255 255 255 / 0.9);
  --bui-skeleton-glow: rgb(255 255 255 / 0.55);
  --bui-skeleton-bloom: rgb(255 255 255 / 0.35);
  overflow: hidden;
  isolation: isolate;
}

.dark .bui-skeleton {
  --bui-skeleton-line: rgb(255 255 255 / 0.2);
  --bui-skeleton-glow: rgb(255 255 255 / 0.08);
  --bui-skeleton-bloom: rgb(255 255 255 / 0.04);
}

.bui-skeleton::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, transparent, var(--bui-skeleton-line)) right / 2px 100% no-repeat,
    linear-gradient(90deg, transparent, var(--bui-skeleton-glow)) right / 72px 100% no-repeat,
    linear-gradient(90deg, transparent, var(--bui-skeleton-bloom)) right / 240px 100% no-repeat;
  translate: -100% 0;
  animation: bui-skeleton-sheen 2.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.bui-skeleton:dir(rtl)::after {
  scale: -1 1;
  animation-direction: reverse;
}

@keyframes bui-skeleton-sheen {
  0% {
    translate: -100% 0;
  }

  60%,
  100% {
    translate: 100% 0;
  }
}`;function t(e,t){let n=RegExp(`--${t}-([a-z0-9-]+):\\s*([^;]+);`,`g`),r=new Map;for(let t of e.matchAll(n))r.has(t[1])||r.set(t[1],t[2].trim());return r}var n=t(e,`color`);function r(e,t){let n=e=>e.split(/(-)?(\d+)/).filter(Boolean),r=n(e),i=n(t);for(let e=0;e<Math.min(r.length,i.length);e+=1){let t=Number(r[e]),n=Number(i[e]);if(!Number.isNaN(t)&&!Number.isNaN(n)&&t!==n)return t-n;if(r[e]!==i[e])return r[e]<i[e]?-1:1}return r.length-i.length}function i(e,t,i){return{title:t,description:i,items:[...n].filter(([t])=>t.startsWith(e)).map(([e,t])=>({name:e,token:`--color-${e}`,value:t})).sort((e,t)=>r(e.name,t.name))}}var a=[i(`background-`,`表面 Surface`,`卡片、面板、页面底色的层级。primary 最亮，按数值逐级加深表示层级下沉。`),i(`text-`,`文字 Text`,`按重要性分档：primary 正文、secondary 辅助说明、tertiary 弱化信息。`),i(`foreground-`,`前景 Foreground`,`图标与文字共用的前景色，语义与 text 平行。`),i(`border-`,`边框 Border`,`控件描边与分隔线。button-* 用于可交互控件，其余用于静态分隔。`),i(`separator-`,`分隔 Separator`,`纯结构分隔线，不表达状态。`),i(`status-`,`状态 Status`,`业务状态色，成对使用 background + text，不要只取其中一个。`),i(`button-`,`按钮 Button`,`按钮自身的底色与描边，按下与悬停各一档。`),i(`accent-`,`强调 Accent`,`主强调色的完整色阶，50 到 900；组件里只该用语义层，这一组是给语义层引用的。`),i(`gray-`,`中性色阶 Gray`,`所有中性色的来源，语义层大多指向这里。`),i(`blue-`,`蓝色阶 Blue`,`信息与链接色阶。`),i(`red-`,`红色阶 Red`,`错误与危险动作色阶。`),i(`orange-`,`橙色阶 Orange`,`警示色阶，介于红与琥珀之间。`),i(`amber-`,`琥珀色阶 Amber`,`待处理与提醒色阶。`),i(`emerald-`,`翠绿色阶 Emerald`,`成功与已就绪色阶。`),i(`violet-`,`紫色阶 Violet`,`分隔与辅助标识色阶。`)].filter(e=>e.items.length>0),o=n.size,s={"large-title":`特大标题`,"display-1":`展示文字 1`,"display-2":`展示文字 2`,"display-3":`展示文字 3`,"display-4":`展示文字 4`,"title-1":`标题 1`,"title-2":`标题 2`,"title-3":`标题 3`,headline:`小标题`,body:`正文`,"body-2":`正文 2`,"caption-1":`说明文字 1`,"caption-2":`说明文字 2`},c=[`regular`,`medium`,`semibold`,`bold`],l=(()=>{let t=new Map,n=new Map;for(let r of e.matchAll(/--text-([a-z0-9-]+?)(?:--(line-height|letter-spacing|font-weight))?:\s*([^;]+);/g)){let[,e,i,a]=r,o=a.trim();if(!i){t.has(e)||t.set(e,o);continue}n.has(e)||n.set(e,{});let s=n.get(e);s[i]||(s[i]=o)}let r=new Map;for(let[e,i]of t){let t=e.split(`-`),a=t.at(-1);if(!c.includes(a))continue;let o=t.slice(0,-1).join(`-`),s=n.get(e)??{},l=r.get(o)??[];l.push({className:`text-${e}`,size:i,lineHeight:s[`line-height`]??`—`,letterSpacing:s[`letter-spacing`]??`0`,weight:s[`font-weight`]??`400`}),r.set(o,l)}return Object.keys(s).filter(e=>r.has(e)).map(e=>({key:e,title:s[e],steps:r.get(e).sort((e,t)=>c.indexOf(e.className.split(`-`).at(-1))-c.indexOf(t.className.split(`-`).at(-1)))}))})(),u=l.reduce((e,t)=>e+t.steps.length,0);function d(e){return e.endsWith(`rem`)?`${Math.round(Number.parseFloat(e)*16)}px`:e}export{d as a,u as i,o as n,l as r,a as t};