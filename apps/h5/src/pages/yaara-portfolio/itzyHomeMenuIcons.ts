import itzyLogoPng from '@/assets/itzy.png';
import screamFigureGif from '@/assets/scream-figure-jump-transparent.gif';
import dollGif from '@/assets/doll.png';
import tourPosterWebp from '@/assets/tour-poster.webp';

/** 与 NewNew 首页下滑菜单四项一致的入口与图标 */
export const ITZY_HOME_MENU_ENTRIES = [
  {
    to: '/pv/works',
    label: '首页',
    labelEn: 'Home',
    icon: itzyLogoPng,
    iconKind: 'logo' as const,
  },
  {
    to: '/setlist',
    label: '应援法',
    labelEn: 'Fanchant',
    icon: screamFigureGif,
    iconKind: 'art' as const,
  },
  {
    to: '/dolls',
    label: '娃娃图鉴',
    labelEn: 'Doll Guide',
    icon: dollGif,
    iconKind: 'art' as const,
  },
  {
    to: '/schedules',
    label: '演唱会行程',
    labelEn: 'Tour Dates',
    icon: tourPosterWebp,
    iconKind: 'poster' as const,
  },
] as const;

/** /home-page：06 → 心情罐（爱心） */
export const ITZY_HOME_JAR_MENU = {
  to: '/pv/jar',
  label: '金色记忆球',
  labelEn: 'Mood jar',
  iconKind: 'heart' as const,
} as const;

export function itzyHomeMenuEntryForNo(no: string) {
  if (no === '06') return ITZY_HOME_JAR_MENU;
  const idx = Number(no) - 1;
  if (!Number.isFinite(idx) || idx < 0 || idx >= ITZY_HOME_MENU_ENTRIES.length) return null;
  return ITZY_HOME_MENU_ENTRIES[idx];
}

export function itzyHomeMenuUsesHeartIcon(no: string): boolean {
  return no === '06';
}

/** /home-page：01–05 按序对应 MIDZY */
const ITZY_HOME_MENU_NO_LABEL: Record<string, string> = {
  '01': 'M',
  '02': 'I',
  '03': 'D',
  '04': 'Z',
  '05': 'Y',
};

export function itzyHomeMenuDisplayNo(no: string): string | null {
  return ITZY_HOME_MENU_NO_LABEL[no] ?? null;
}

/** /home-page 项目入口覆盖（如 01/M → pv works） */
const ITZY_HOME_PROJECT_HREF: Partial<Record<string, string>> = {
  '01': '/pv/works',
  '02': '/pv/schedules',
  '03': '/pv/dolls',
  '05': '/pv/variety',
  '06': '/pv/jar',
};

export function itzyHomeProjectTo(no: string, base: string, slug: string): string {
  return ITZY_HOME_PROJECT_HREF[no] ?? `${base}/${slug}`;
}