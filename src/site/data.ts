export type ObjectId = 'bottle' | 'hibiscus' | 'cat' | 'ball' | 'knife';
export type FindId = Exclude<ObjectId, 'knife'>;

export interface FindRecord {
  id: FindId;
  en: string;
  ms: string;
  zh: string;
  pinyin: string;
  line: string;
  /** The short fact on the find card, as in the UI mockups. */
  fact: string;
}

export const FINDS: FindRecord[] = [
  {
    id: 'bottle',
    en: 'Bottle',
    ms: 'Botol',
    zh: '瓶子',
    pinyin: 'píngzi',
    line: 'Bottles keep our water safe for later.',
    fact: 'It keeps water for later!',
  },
  {
    id: 'hibiscus',
    en: 'Hibiscus',
    ms: 'Bunga raya',
    zh: '大红花',
    pinyin: 'dà hóng huā',
    line: 'It is the national flower of Malaysia!',
    fact: "Malaysia's national flower!",
  },
  {
    id: 'cat',
    en: 'Cat',
    ms: 'Kucing',
    zh: '猫',
    pinyin: 'māo',
    line: 'Cats say meow and love a warm nap.',
    fact: 'Cats say meow!',
  },
  {
    id: 'ball',
    en: 'Ball',
    ms: 'Bola',
    zh: '球',
    pinyin: 'qiú',
    line: 'Round things roll. Can you kick it?',
    fact: 'Round things roll!',
  },
];

export const TOYBOX: { id: ObjectId; label: string }[] = [
  { id: 'bottle', label: 'Bottle' },
  { id: 'hibiscus', label: 'Flower' },
  { id: 'cat', label: 'Cat' },
  { id: 'ball', label: 'Ball' },
  { id: 'knife', label: 'Knife' },
];

export function findById(id: string | undefined | null): FindRecord | undefined {
  return FINDS.find((f) => f.id === id);
}

/** Sample child and place for the parent-side demo. Clearly labelled as sample on the page. */
export const SAMPLE_CHILD = 'Aisyah';
export const SAMPLE_PLACE = 'Neighbourhood park';

/** Today's quest on the device: take 3 pictures. */
export const QUEST: FindId[] = ['hibiscus', 'cat', 'ball'];

export const C = {
  cream: '#F7F0E1',
  paper: '#FFFDF7',
  ink: '#23301F',
  yellow: '#FFD22B',
  orange: '#FF7A2F',
  blue: '#2673E8',
  green: '#2D8A4E',
  red: '#E6392F',
  pink: '#F6A8A0',
} as const;
