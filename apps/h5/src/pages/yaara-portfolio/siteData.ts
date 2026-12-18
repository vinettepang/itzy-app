/** 所有尺寸 / 坐标均来自 yaaraisraeli.com 在 1440×900 视口下的实测值 */

export const SITE_REF = 'https://www.yaaraisraeli.com/';

const MEDIA = 'https://static.wixstatic.com/media/';

export function wixImage(id: string, w: number, h: number): string {
  const file = `b853eb_${id}`;
  if (file.endsWith('.gif')) return `${MEDIA}${file}`;
  return `${MEDIA}${file}/v1/fit/w_${Math.round(w * 2)},h_${Math.round(h * 2)},q_90,enc_auto/${file}`;
}

/** Wix 视频的封面图以 `f000.jpg` 结尾，去掉后缀即视频 id */
export function wixVideo(id: string, quality: '360p' | '480p' | '720p' = '480p'): string | null {
  if (!id.endsWith('f000.jpg')) return null;
  return `https://video.wixstatic.com/video/b853eb_${id.replace('f000.jpg', '')}/${quality}/mp4/file.mp4`;
}

export const CONTACT = {
  email: 'mailto:yaaraisraeli@gmail.com',
  instagram: 'https://www.instagram.com/yaaraisraeli/',
  linkedin: 'https://www.linkedin.com/in/yaara-israeli-8a4b77356/',
  bobo: 'https://www.instagram.com/tres_bobo/',
};

/** [id, x, y, w, h]，x 相对项目内容列左边缘，列宽 778 */
export type MediaItem = [string, number, number, number, number];

export interface Project {
  no: string;
  slug: string;
  title: string;
  kind: string;
  description: string;
  /** 描述末尾带下划线的署名 */
  credit?: string;
  meta: [string, string];
  /** 首页画廊中的缩略图 */
  thumb: { src: string; video?: string; x: number; y: number; lx: number; ly: number; w: number; h: number; z: number };
  media: MediaItem[];
}

const col = (base: number, items: MediaItem[]): MediaItem[] =>
  items.map(([id, x, y, w, h]) => [id, x - base, y, w, h]);

const stack = (ids: string[], x: number, y0: number, w: number, h: number, step: number): MediaItem[] =>
  ids.map((id, i) => [id, x, y0 + i * step, w, h]);

export const PROJECTS: Project[] = [
  {
    no: '01',
    slug: 'project01',
    title: 'Id / a bag',
    kind: 'Multimedia project',
    description:
      'The project included research work\nas well as interviewing and documenting\nstrangers on the streets of Paris,\nas part of my studies there.\n \nThe project deals with the handbag-\nand the objects found inside it:\nitems that every person, whoever they\nmay be, carries with them throughout\nthe day and night. I treat the handbag as\nan analogy for the identity card of the\nperson who carries it.\nI argue that your bag, and the objects\nyou choose to carry in it, are necessarily\na reflection of your personality, beliefs,\nand the choices you make in life.',
    meta: ['Paris, Penninghen, 2025', 'Print. Website. Video. Image Making. Production.'],
    thumb: {
      src: 'https://static.wixstatic.com/media/b853eb_49fb89b2db9b426db98cfb5367167055~mv2.png/v1/fill/w_428,h_598,al_c,q_85,usm_0.66_1.00_0.01,enc_auto/id_%20a%20bag_edited.png',
      x: 253, y: 227, lx: -1, ly: -20, w: 234, h: 313, z: 2,
    },
    media: col(323, [
      ['2d56e69eba264f77a54ed85417e8283df000.jpg', 324, 122, 778, 430],
      ['4caedac39624441ea9affbfb03bfb248~mv2.gif', 371, 627, 682, 484],
      ['213860e360b24b879d8d77b57e0146c8~mv2.png', 428, 1185, 570, 360],
      ['a5dd2034ca10438ebe58ec803a6e64d7~mv2.png', 495, 1524, 432, 325],
      ['2375163182e84957b28651a87a5bcc05~mv2.png', 455, 1871, 490, 198],
      ['b32f1a8ef2e44fbca41ec12c26cd6023f000.jpg', 323, 2474, 778, 430],
      ['5d28d0cbb7f04d40813b1e88c6906950~mv2.jpg', 323, 2978, 378, 531],
      ['5a68cdb228874546a597de7b4ee3a5c0~mv2.jpg', 723, 2978, 377, 533],
      ['e4565e28c71f4145854a306fa93cdf60f000.jpg', 323, 3584, 778, 430],
      ['bc393898455c4680adbff1dee4bfe3f0f000.jpg', 324, 4088, 778, 430],
      ['0ffa2e361ed9466d9bad6adc8164b626~mv2.gif', 324, 4592, 778, 397],
    ]),
  },
  {
    no: '02',
    slug: 'project02',
    title: 'Woman. Princess.',
    kind: 'Book design',
    description:
      'A book, along with digital interactions, that delves into the life of Princess Diana, presenting topics that remain relevant today through her personal story.\nThe project invites readers to question and reflect on the treatment of women\nin a world where virginity is idealized,\nthe blurred boundaries between private and public life, and the cost of living\nas a woman in today’s world-\nthrough Diana’s story.',
    meta: ['Tel aviv, Hit, 2024. 13.5*16.5 cm. 158 pages.', 'Print. Digital. Image Making.'],
    thumb: {
      src: 'https://static.wixstatic.com/media/b853eb_c0858c6edd144e9799ffae468ae5bb29~mv2.png/v1/crop/x_40,y_34,w_444,h_520/fill/w_390,h_458,fp_0.50_0.50,q_85,usm_0.66_1.00_0.01,enc_auto/princess_edited.png',
      x: 461, y: 528, lx: 57, ly: -21, w: 242, h: 267, z: 4,
    },
    media: [
      ...col(315, [
        ['a9e856ce6325412db7a36bbb57b7dfa4~mv2.gif', 315, 145, 778, 379],
        ['e03e6fb9f860495cb5c083b945326966~mv2.gif', 315, 551, 778, 484],
        ['0257eb62ced2405589856d83079a54b3~mv2.png', 381, 1131, 648, 431],
      ]),
      ...stack(
        [
          '2422e5b03af3448e891dc87a3893261a~mv2.png',
          '43c868ecf9094cb7932e8b64dd740057~mv2.png',
          'e3f2b09d072146e8afd0b81d0b7a9f6cf000.jpg',
          'c1db93514fa44968a1e6461a01f42202~mv2.png',
          '483c12ce9f15428f882964f033aca5f0f000.jpg',
          '9082680765f848fcb23b8c40104785d5~mv2.png',
          '5ef572ae2693411e97c6fbcc31f45120~mv2.png',
          'f78ce670629c49cdbed9da3c5f03dc62~mv2.png',
          'e5495221d74647b284dbe35a05ceb7b2~mv2.png',
          'daabda075f2d44f2be911bf6b2d7f7e6~mv2.gif',
          'a396f2aad6bb4a78829d5de03545a90a~mv2.png',
          '7d94ae334c9342c6a685c2acfbcc7ace~mv2.png',
          '84fa0edb3a2f4933983a4a8b52bc9896~mv2.png',
          '4dc065faddbb4d8b8e9ee33c147a0d50~mv2.png',
          '96a1775024a54086a59b430d0374e616~mv2.png',
          '023f74f141714d518f553421be25d702~mv2.png',
        ],
        0, 1658, 778, 431, 526.5,
      ),
    ],
  },
  {
    no: '03',
    slug: 'project03',
    title: 'Christofle',
    kind: 'Web design',
    description:
      'A conceptual website designed for user customization of pieces inspired by the French silverware brand- Christofle.\nThe project envisions a digital platform where users can shape a Christofle model into a final personalized design.\n\nFeaturing 3D image-making inspired\nby Christofle’s products, made by collaboration with ',
    credit: 'Louis Sebk.',
    meta: ['Paris, Penninghen, 2025.', 'Website. Image Making.'],
    thumb: {
      src: 'https://static.wixstatic.com/media/b853eb_5216c7e47b1c45b99afdaef9cc3438e9~mv2.gif',
      x: 346, y: 144, lx: 115, ly: -10, w: 455, h: 225, z: 1,
    },
    media: [
      ...col(304, [
        ['41e9ec49004246e489adf62a982fe1c3~mv2.gif', 305, 111, 173, 252],
        ['3eb949b54c4b4d0cb9903844727789cb~mv2.gif', 505, 111, 173, 252],
        ['5216c7e47b1c45b99afdaef9cc3438e9~mv2.gif', 654, 165, 317, 144],
        ['f984f3076d704ae78a11e7de4d036f24~mv2.gif', 910, 110, 173, 252],
      ]),
      ...stack(
        [
          'b3eccc1c611843298effd25cb8728739f000.jpg',
          '118d1f3e0c86422992c4598cbc567e4ff000.jpg',
          'bcdbc84518ee400e91dd031b8627c026f000.jpg',
          '0036c3ac92c9407a94584063155e0ebef000.jpg',
          '508546c2daf64e939d5dcce270e8a95cf000.jpg',
          '74dfb91fd08244e995639fa3ff22d67af000.jpg',
          '2d8dc8a0c422498f9e6fe850088674b0f000.jpg',
          'b9efd817cbf64c4b83324a22c14e0d16f000.jpg',
          'fa8f997a26044e9e9ce49a0e27fc2c11f000.jpg',
          'bbbe61318ce04bd2a937a7d1d1a98569f000.jpg',
        ],
        1, 710, 778, 431, 527,
      ),
    ],
  },
  {
    no: '04',
    slug: 'project04',
    title: 'Manifest',
    kind: 'Web design',
    description:
      'A digital interactive magazine-\n׳Manifest׳-  explores the theme from multiple perspectives. It encourages readers to question, reflect, learn, and engage in their own process of\nexploration and experimentation.\n\nA big manifestation believer.',
    meta: ['Tel Aviv, Hit, 2024.', 'Website. Image Making.'],
    thumb: {
      src: 'https://static.wixstatic.com/media/b853eb_52db6e9878d24c91a0415f9fa6c2b7f8f000.jpg/v1/fill/w_464,h_266,al_c,q_80,enc_auto/b853eb_52db6e9878d24c91a0415f9fa6c2b7f8f000.jpg',
      video: 'https://video.wixstatic.com/video/b853eb_52db6e9878d24c91a0415f9fa6c2b7f8/360p/mp4/file.mp4',
      x: 518, y: 324, lx: 8, ly: -31, w: 232, h: 133, z: 6,
    },
    media: stack(
      [
        '600f23ac2dd94b0a9419e56fae874767f000.jpg',
        'f9059270fce049efb271efac39578141~mv2.png',
        'dd02d30589484db0badf66fe1fa8604bf000.jpg',
        '2060a56b986e4feaac6f9ce4ac961b89f000.jpg',
        '1df5c561f38a4b4b9a472b01bd7ccaacf000.jpg',
        '0679a7ce9383422a978269800787cf8ff000.jpg',
        '542e88c148be43d5a2eb1aa668d9d442f000.jpg',
        '365c6e595dc14e0cbecdca5247225fcaf000.jpg',
        '937554cc87f943d8afa85a61f9636ccdf000.jpg',
        'd950b7a2d54048aaa53e77e59ffe5e54f000.jpg',
        '83042701cbc84f04be28b7d7487bb0f2f000.jpg',
        '020bfccd5c4b4916a2642c55e20fc4f0~mv2.png',
      ],
      1, 169, 778, 431, 534.7,
    ),
  },
  {
    no: '05',
    slug: 'project05',
    title: 'Zait',
    kind: 'Branding',
    description:
      'Visual identity and branding for a locally produced olive oil from the village of Rama, Israel. Designed for three traditional olive varieties. This project is designed with the idea of an international audience that appreciates quality and authenticity. The branding highlights the oil’s raw, handmade character while keeping\nthe design clean and refined.',
    meta: ['Tel aviv, Hit, 2024.', 'Branding. Visual Identity.'],
    thumb: {
      src: 'https://static.wixstatic.com/media/b853eb_8dc8ddc1ad3547268538faacf9a77136~mv2.png/v1/crop/x_11,y_35,w_732,h_899/fill/w_374,h_446,fp_0.50_0.50,q_85,usm_0.66_1.00_0.01,enc_auto/%D7%96%D7%99%D7%AA%20%D7%91%D7%95%D7%93%D7%93_edited.png',
      x: 738, y: 460, lx: 3, ly: -24, w: 187, h: 223, z: 5,
    },
    media: col(315, [
      ['06239ae47e294103b4911a40d6054463~mv2.png', 315, 115, 778, 484],
      ['b31650e4973746b8bc607ecda40cd1ee~mv2.png', 315, 665, 778, 475],
      ['4e5f578d0f7448d5beaf3129289d75af~mv2.png', 410, 1226, 331, 403],
      ['8e099c2a1b1344cb98515368e887bcf3~mv2.png', 671, 1242, 360, 418],
      ['c9e215dab28b413cb99d2b6ae23fed44~mv2.png', 417, 1727, 576, 475],
      ['65b5b96170b24d93a86ca8cce18088a8~mv2.png', 315, 2269, 778, 1080],
      ['dec43f079df1495e8b8b8051e9720d70~mv2.png', 316, 3415, 778, 431],
      ['863cfab2b8114f229df2059ff589528a~mv2.png', 344, 3913, 720, 684],
    ]),
  },
  {
    no: '06',
    slug: 'project06',
    title: '101 concrete poetry',
    kind: 'Book design',
    description:
      'Design and production of a book on the subject of concrete poetry-a form of poetry that expresses itself through the visual arrangement of text on the page, functioning as a typographic image shaped by the content itself.\n\nThe design of the book reflects the nature of the movement and makes reference to the process of writing notes and sketches in the artists’ creative work. This is expressed both in the graphic language and in the book’s binding and production.',
    meta: ['Paris, Penninghen, 2025. 14.5*21 cm. 73 pages', 'Print.'],
    thumb: {
      src: 'https://static.wixstatic.com/media/b853eb_4d8c94da6bea42d28dc54645b0c5be94~mv2.png/v1/crop/x_0,y_3,w_2350,h_1967/fill/w_470,h_392,fp_0.50_0.50,q_85,usm_0.66_1.00_0.01,enc_auto/101__edited_edited.png',
      x: 776, y: 217, lx: 51, ly: -41, w: 254, h: 220, z: 3,
    },
    media: [
      ...col(315, [
        ['6b0b04e5f4bd4c72956df73d8e203c99~mv2.gif', 315, 122, 778, 900],
        ['2d31b6b9d9a54d5ab68923e39495b345~mv2.png', 363, 1096, 682, 827],
      ]),
      ...stack(
        [
          '0a130436d6d94a09b65824e10eea42d1~mv2.png',
          'db5de89651264523ba7ec3b4a8f500bd~mv2.png',
          '56e7ee975f6b42278e6c61c2b99036c3~mv2.png',
          'bc55e7bfe22748c0b43120a57f84f2ae~mv2.png',
          'fc38d8f3be8d442bb2aca8223529c3b9~mv2.png',
          '19bc6295617e4681bf4b8613219c8fe9~mv2.png',
          '467599a73b074a31ae684c95660eae09~mv2.png',
          '78f4c44f99ba4906a666fbf5c88d7cb8~mv2.png',
          'e025fa52fcde4ed8a1924d97b12955b0~mv2.png',
          'aa1c843239534660b09596c6291ac767~mv2.png',
          '22dfd5a9c23a4aa49a62519e9c630663~mv2.png',
          '32874a23230044eb84de9782077690e0~mv2.png',
          '9c91bc76814b4ef1b1e94349fa9991eb~mv2.png',
          '2eb4cda77b37483fa105787539dd164d~mv2.png',
        ],
        44, 1996, 691, 533, 606.8,
      ),
      ['49a24b1588004a18adc6a3528ee09d3f~mv2.gif', 0, 10492, 778, 550],
    ],
  },
];

/** très_bobo 悬停层：背景视频 + 上下呼吸漂浮的街拍 */
export const BOBO_VIDEO = 'https://video.wixstatic.com/video/b853eb_0a2aff43fb09471d89c162948fa267d6/720p/mp4/file.mp4';
export const BOBO_POSTER =
  'https://static.wixstatic.com/media/b853eb_0a2aff43fb09471d89c162948fa267d6f000.jpg/v1/fill/w_1440,h_900,al_c,q_85,enc_auto/poster.jpg';

export const BOBO_SHOTS = [
  { id: '0e7da7b0f61f4ed686e6a1ff0bd8abf9~mv2.jpg', x: 350, y: -100, w: 200, h: 339, dur: 24.4, dist: 227, date: '9.2.25', time: '14:44' },
  { id: '02917964cdf44f3fb15c622125f8fdb3~mv2.jpeg', x: 1130, y: 21, w: 280, h: 190, dur: 23.3, dist: 216, date: '28.5.25', time: '17:37' },
  { id: 'e6769b3b2ec740fd9e8f42fb09450030~mv2.png', x: 579, y: 108, w: 250, h: 159, dur: 29.6, dist: 370, date: '1.6.25', time: '16:03' },
  { id: '564ff985b01247deb842e32acf2046a2~mv2.jpeg', x: 24, y: 551, w: 300, h: 359, dur: 27.5, dist: 321, date: '31.3.25', time: '11:25' },
  { id: '0e24e5cfddfc42ec92acb9907cfaec8e~mv2.jpg', x: 813, y: 653, w: 360, h: 273, dur: 20.5, dist: 224, date: '13.5.25', time: '14:56' },
];

export const ABOUT_TEXT = [
  'I’m Yaara, a graphic designer, illustrator, art director.\nMy work is deeply inspired by the places I live in\nand travel to, as well as by my surroundings and the\nobjects I observe every day.',
  'Typography, fashion, architecture, books, classical\nart, cinema, stories, facts, feelings and emotions-\nall shape my creative process.\nI like to combine these inspirations in my design\nand illustration work, bringing them into my creations.',
];
export const ABOUT_BOBO = [
  'I also have a strong interest in documenting moments\nand highlighting the beauty in small, often hidden\ndetails- as reflected in my ',
  ' page,\nboth here and on Instagram.',
];
export const ABOUT_OUTRO = 'This portfolio is an invitation to step into my world\nand see how I think, observe, and create.';

export const ABOUT_TAGS = [
  { t: '* Image Making', x: 606, y: 57, dur: 15, dist: 25 },
  { t: '* Print', x: 770, y: 221, dur: 8.2, dist: 25 },
  { t: '* Art Direction', x: 927, y: 360, dur: 8.1, dist: 29 },
  { t: '* Digital', x: 1034, y: 88, dur: 8.1, dist: 25 },
  { t: '* Styling', x: 1172, y: 243, dur: 8.5, dist: 25 },
  { t: '* Illustration', x: 1246, y: 94, dur: 7.7, dist: 25 },
];

export interface PlayItem {
  id: string;
  x: number;
  y: number;
  ix?: number;
  w: number;
  h: number;
  dur: number;
  dist: number;
  title: string;
  kind: string;
  year: string;
}

export const PLAYGROUND: PlayItem[] = [
  { id: '144b5aacc0a543cbb4dee641661cf155~mv2.png', x: 1094, y: -88, w: 128, h: 144, dur: 41.3, dist: 219, title: 'Makolet', kind: 'illustration', year: '2024' },
  { id: 'a67045f0cc5246c0bdb9f832b959275b~mv2.jpg', x: 239, y: -201, ix: 34, w: 144, h: 198, dur: 13.3, dist: 110, title: 'A sketch & a thought', kind: 'illustration', year: '2022' },
  { id: 'cd7db3bcf88c42c1aad9bc6c33ee46fa~mv2.jpg', x: 424, y: -31, w: 187, h: 144, dur: 41.3, dist: 219, title: 'Makolet', kind: 'illustration', year: '2024' },
  { id: '3ac6dba14e3e4aa4bec1f9690418120a~mv2.jpg', x: 645, y: -193, w: 144, h: 199, dur: 18.5, dist: 159, title: 'Thursday night', kind: 'prints & branding', year: '2023' },
  { id: '738e653b0965448990493a2c5569c039~mv2.png', x: 757, y: 88, w: 288, h: 134, dur: 14.7, dist: 56, title: 'Based In Tel-Aviv', kind: 'single illustration', year: '2025' },
  { id: '288c5e20218e426a908a16fa42baa622~mv2.png', x: 1025, y: 161, w: 101, h: 161, dur: 28.5, dist: 162, title: 'Thursday night', kind: 'illustration', year: '2023' },
  { id: '1e5c89aa008a44c38503c98b2b9e6660~mv2.jpg', x: 902, y: 648, w: 187, h: 258, dur: 33.4, dist: 191, title: 'Koolina', kind: 'styling & production', year: '2022' },
  { id: '1689b6791f984b6da071ab733de0b6e7~mv2.jpg', x: 322, y: 120, w: 144, h: 199, dur: 33.4, dist: 191, title: 'Koolina', kind: 'styling & production', year: '2022' },
  { id: '05de71bd2b4746b8a0d081c01683d625~mv2.png', x: 54, y: 255, w: 115, h: 158, dur: 41.3, dist: 219, title: 'Makolet', kind: 'illustration', year: '2024' },
  { id: 'ad5ebba0be0c438ba3451e406da2c361~mv2.jpg', x: 162, y: 452, w: 144, h: 199, dur: 18.5, dist: 159, title: 'Thursday night', kind: 'prints & branding', year: '2023' },
  { id: 'c981aab1cda74ed9af144a1d7646fdad~mv2.jpg', x: 742, y: 293, w: 144, h: 199, dur: 11.5, dist: 72, title: 'Thursday night', kind: 'prints & branding', year: '2023' },
  { id: '8f664244dbf948588170ad7637ae8a0e~mv2.jpg', x: 1173, y: 354, w: 227, h: 159, dur: 13.3, dist: 110, title: 'A sketch & a thought', kind: 'illustration', year: '2022' },
  { id: '260c8d8cdf9646de9a8ac6bc5c29f445~mv2.jpg', x: 578, y: 710, w: 227, h: 159, dur: 23.7, dist: 151, title: 'A sketch & a thought', kind: 'illustration', year: '2022' },
  { id: '578d7153321d49af881501ebe4ed7dd0~mv2.png', x: 518, y: 254, w: 202, h: 161, dur: 28.5, dist: 162, title: 'Thursday night', kind: 'illustration', year: '2023' },
  { id: 'aeef6f4d81b449fb8cfa6ccfac8d3f12~mv2.jpg', x: 1207, y: 55, w: 144, h: 199, dur: 33.4, dist: 191, title: 'Koolina', kind: 'styling & production', year: '2022' },
  { id: '10f1c9bf936849688fa3b51776b95344~mv2.png', x: 48, y: -18, w: 144, h: 138, dur: 28.5, dist: 162, title: 'Thursday night', kind: 'illustration', year: '2023' },
  { id: 'bb691bd0d37f4dbfa6f0e7a7c8315b91~mv2.png', x: 732, y: -174, w: 151, h: 158, dur: 41.3, dist: 219, title: 'Makolet', kind: 'illustration', year: '2024' },
];

/** 竖排 "yaara i." 字标，原站为 SVG 矢量形状 */
export const WORDMARK_VIEWBOX = '0 0.21 175.4 597.12';
export const WORDMARK_PATHS = [
  'm39 500.331 110.4 43.599c11 4.4 26 9.6 26 28.4 0 6.4-1.2 11-2 13.6h-12v-2.4c.8-8.8.2-15-5.6-20.4-4.6-4.2-13.2-8.4-23.2-4.4L39 597.33v-18l83.2-31.2v-.4L39 518.33z',
  'M65 429.409c-8 0-14.8 4.4-14.8 20.8 0 19.4 5.6 25.8 20.4 26.8v16c-19.6-1-34.4-13.2-34.4-42.8 0-19.4 7.6-36.8 32.2-36.8H118c8 0 12.4-1.4 11.2-11.6h11.2c1.4 4.2 1.6 6.4 1.6 9.4 0 9.6-2.6 15.4-13.8 18.2v.4c9.6 6.4 15.6 17.8 15.6 34.6 0 20.6-11.8 33.6-29 33.6-23.2 0-29.2-17.2-34.2-43.6-3.2-17.2-5.4-25-15.6-25m64.8 33.4c0-19-8.6-33.4-28.2-33.4h-17c3 3 5.8 12.8 8 23.6 4.2 19.8 9.2 29 21.4 29 10 0 15.8-6 15.8-19.2',
  'M65 327.456c-8 0-14.8 4.4-14.8 20.8 0 19.4 5.6 25.8 20.4 26.8v16c-19.6-1-34.4-13.2-34.4-42.8 0-19.4 7.6-36.8 32.2-36.8H118c8 0 12.4-1.4 11.2-11.6h11.2c1.4 4.2 1.6 6.4 1.6 9.4 0 9.6-2.6 15.4-13.8 18.2v.4c9.6 6.4 15.6 17.8 15.6 34.6 0 20.6-11.8 33.6-29 33.6-23.2 0-29.2-17.2-34.2-43.6-3.2-17.2-5.4-25-15.6-25m64.8 33.4c0-19-8.6-33.4-28.2-33.4h-17c3 3 5.8 12.8 8 23.6 4.2 19.8 9.2 29 21.4 29 10 0 15.8-6 15.8-19.2',
  'M36.2 243.302c0-3.8.2-6.6.6-9.4h16v.4c-3.6 22.2 12 37.601 33.8 37.601H141v16H39v-16h20.2v-.4c-13.4-5.4-23-13.601-23-28.201',
  'M65 160.854c-8 0-14.8 4.4-14.8 20.8 0 19.4 5.6 25.8 20.4 26.8v16c-19.6-1-34.4-13.2-34.4-42.8 0-19.4 7.6-36.8 32.2-36.8H118c8 0 12.4-1.4 11.2-11.6h11.2c1.4 4.2 1.6 6.4 1.6 9.4 0 9.6-2.6 15.4-13.8 18.2v.4c9.6 6.4 15.6 17.8 15.6 34.6 0 20.6-11.8 33.6-29 33.6-23.2 0-29.2-17.2-34.2-43.6-3.2-17.2-5.4-25-15.6-25m64.8 33.4c0-19-8.6-33.4-28.2-33.4h-17c3 3 5.8 12.8 8 23.6 4.2 19.8 9.2 29 21.4 29 10 0 15.8-6 15.8-19.2',
  'M19.2 52.003c0 4.4-3.4 10-9.6 10s-9.6-5.6-9.6-10c0-4.6 3.4-10 9.6-10s9.6 5.4 9.6 10m19.8 8v-16h102v16z',
  'M142.4 11.21c0 6.2-4.2 11-11 11-6.6 0-11-4.8-11-11s4.4-11 11-11c6.8 0 11 4.8 11 11',
];
