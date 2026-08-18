/**
 * サイト全体の設定。ここを書き換えれば表示が変わります。
 * （ライブ情報・楽曲は Supabase 側で管理するのでここには書きません）
 */

export const SITE = {
  name: 'Yuva',
  tagline: '爆音 4-PIECE / from TOKYO',
  note: 'EST. 2025 — BASEMENT ROCK',
  description: '東京を拠点に活動する4ピースロックバンド Yuva のオフィシャルサイト。',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://yuva.example',
  contact: 'info@yuva-band.example',
  storeUrl: '/store', // BASE / STORES / Shopify を使うならここを外部URLに

  /**
   * MUSIC セクションで鳴らす Spotify。
   *   アーティスト : spotify:artist:xxxxx
   *   アルバム     : spotify:album:xxxxx
   *   プレイリスト : spotify:playlist:xxxxx
   * Spotify のURL末尾のIDをそのまま使えます。空にすると COMING SOON 表示。
   */
  spotifyUri: 'spotify:artist:3B9mRrqDXScYXR8kokflps',
} as const;

export const IMG = {
  stage: '/assets/img/stage.jpg',
  crowd: '/assets/img/crowd.jpg',
  groupWall: '/assets/img/group-wall.jpg',
  faces: '/assets/img/group-close.jpg',
  hands: '/assets/img/hands.jpg',
  green: '/assets/img/greenroom.jpg',
  greenV: '/assets/img/greenroom-v.jpg',
} as const;

export const LOGO = {
  teal: '/assets/logo/logo-wordmark-teal.svg',
  white: '/assets/logo/logo-wordmark-white.svg',
  black: '/assets/logo/logo-wordmark-black.svg',
} as const;

export const NAV = [
  { href: '/#wall', label: 'PHOTO' },
  { href: '/#members', label: 'MEMBER' },
  { href: '/#music', label: 'MUSIC' },
  { href: '/live', label: 'LIVE' },
  { href: '/#schedule', label: 'SCHEDULE' },
  { href: '/store', label: 'STORE' },
  { href: '/#links', label: 'LINKS' },
] as const;

/**
 * PHOTO WALL の初期表示。
 * Supabase の photos テーブルがまだ無いときは、これが表示されます
 * （002_photos.sql を実行すると、これと同じ内容がDBに入って編集できるようになります）
 */
export const DEFAULT_PHOTOS = [
  { src: IMG.stage, x: 4, y: 6, rot: -3.5 },
  { src: IMG.crowd, x: 27, y: 14, rot: 2.5 },
  { src: IMG.green, x: 51, y: 4, rot: -2 },
  { src: IMG.groupWall, x: 72, y: 16, rot: 3 },
  { src: IMG.faces, x: 12, y: 48, rot: 2 },
  { src: IMG.hands, x: 38, y: 52, rot: -4 },
  { src: IMG.greenV, x: 63, y: 56, rot: 1.5 },
] as const;

export const STICKERS = [
  { cls: 'st1', text: 'NEW EP OUT', style: { left: '8%', top: '22%' } },
  { cls: 'st2', text: 'TOKYO', style: { right: '9%', top: '18%' } },
  { cls: 'st3', text: 'SINCE 2025', style: { left: '12%', bottom: '24%' } },
  { cls: 'st4', text: 'LIVE!!', style: { right: '11%', bottom: '28%' } },
  { cls: 'st5', text: 'NO ENCORE', style: { left: '44%', top: '12%' } },
  { cls: 'st6', text: 'GOODS SOON', style: { right: '26%', bottom: '14%' } },
] as const;

/** メンバーは確定済み。プロフィール文は仮なので差し替えてください */
export const MEMBERS = [
  {
    name: 'KANON',
    part: 'GT / VO',
    bio: '作詞作曲担当。歌いながらギターを弾く。ライブ後はだいたい声が出てない。',
    img: '/assets/img/member-kanon.jpg',
    pos: 'center 18%',
  },
  {
    name: 'KAZUMA',
    part: 'GUITAR',
    bio: '轟音リフ製造機。無口だが音はいちばんうるさい。',
    img: '/assets/img/member-kazuma.jpg',
    pos: 'center 18%',
  },
  {
    name: 'ITSUKI',
    part: 'BASS',
    bio: '低音番長。革ジャンと白サングラスがトレードマーク。いちばん動く。',
    img: '/assets/img/member-itsuki.jpg',
    pos: 'center 18%',
  },
  {
    name: 'YOUTA',
    part: 'DRUMS',
    bio: '淡々と叩いてるように見えて誰よりも速い。物販の在庫管理も担当。',
    img: '/assets/img/member-youta.jpg',
    pos: 'center 18%',
  },
] as const;

type LinkItem = { name: string; cat: string; url: string; kind: 'mus' | 'soc' };

/** URL を空文字にすると「準備中」表示になります */
export const LINKS: LinkItem[] = [
  {
    name: 'SPOTIFY',
    cat: 'MUSIC',
    url: 'https://open.spotify.com/intl-ja/artist/3B9mRrqDXScYXR8kokflps',
    kind: 'mus',
  },
  {
    name: 'APPLE MUSIC',
    cat: 'MUSIC',
    url: 'https://music.apple.com/jp/artist/yuva/1887008843',
    kind: 'mus',
  },
  { name: 'YOUTUBE', cat: 'MUSIC', url: 'https://www.youtube.com/@Yuva-h2g', kind: 'mus' },
  {
    name: 'INSTAGRAM',
    cat: 'SOCIAL',
    url: 'https://www.instagram.com/yu_va.official/',
    kind: 'soc',
  },
  { name: 'X', cat: 'SOCIAL', url: 'https://x.com/yu_vaoffical_', kind: 'soc' },
];

export const TICKER_A = ['Yuva', 'TOKYO BASEMENT ROCK', 'LIVE SCHEDULE'];
export const TICKER_B = ['GOODS COMING SOON', 'SINCE 2025', 'Yuva', 'NO ENCORE'];
