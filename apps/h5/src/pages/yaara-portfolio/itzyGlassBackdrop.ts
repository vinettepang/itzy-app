import type { PanterBackdrop } from '@/components/uicoms/PanterVisionHero';

/** 与 .yi-root 页面底色一致，避免玻璃旋转时露出黑边 */
export const YAARA_ITZY_GLASS_BG = '#e0e0e0';

/** 浅灰底，仅烘托玻璃字折射，不包含 Panter Vision 海报排版 */
export const yaaraItzyGlassBackdrop: PanterBackdrop = (ctx, w, h) => {
  ctx.fillStyle = YAARA_ITZY_GLASS_BG;
  ctx.fillRect(0, 0, w, h);
};