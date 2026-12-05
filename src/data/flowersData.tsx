import React from 'react';

/**
 * STRICT 5-COLOUR PALETTE CONSTANTS
 * Green (#2D8A4E), Beige (#F5EFE0), Bright Yellow (#FFD22B), Bright Red (#E6392F), Blue (#2673E8)
 */
export const PALETTE = {
  beige: '#F5EFE0',
  green: '#2D8A4E',
  yellow: '#FFD22B',
  red: '#E6392F',
  blue: '#2673E8',
  white: '#FFFFFF',
  ink: '#1A211B',
} as const;

export interface MalaysianItem {
  id: 'bunga-raya' | 'rambutan' | 'kuih-lapis' | 'bunga-melur';
  shortName: string; // 1–2 bold words for Kid Screen
  englishSub: string;
  countTotal: number;
  traitWord: string; // 1–2 words for Sense/Fact screen
  traitColor: string;
  kidVoiceIntro: string;
  kidVoiceTrait: string;
  landingSummary: string;
}

export const MALAYSIAN_ITEMS: MalaysianItem[] = [
  {
    id: 'bunga-raya',
    shortName: 'Bunga Raya',
    englishSub: 'National Hibiscus',
    countTotal: 5,
    traitWord: '5 Red Petals',
    traitColor: PALETTE.red,
    kidVoiceIntro:
      'Woohoo! Bunga Raya! Malaysia’s bright red national flower! Press yellow to count five petals!',
    kidVoiceTrait: 'Five big bright red petals shining in the warm sun!',
    landingSummary:
      'The national flower has exactly five petals, which makes it the first thing kids learn to count. The yellow stamen in the middle gives them something to spot.',
  },
  {
    id: 'rambutan',
    shortName: 'Rambutan',
    englishSub: 'Hairy Local Fruit',
    countTotal: 3,
    traitWord: 'Sweet Inside',
    traitColor: PALETTE.green,
    kidVoiceIntro:
      'Yummy! Rambutan! Ticklish red hair outside, and sweet juicy white fruit inside!',
    kidVoiceTrait: 'Rambut means hair! Peel the red shell to see the sweet white fruit!',
    landingSummary:
      '"Rambut" means hair in Bahasa Melayu. Kids hear the word, touch the shell, and work out for themselves why the fruit got its name.',
  },
  {
    id: 'kuih-lapis',
    shortName: 'Kuih Lapis',
    englishSub: 'Layered Steamed Kuih',
    countTotal: 4,
    traitWord: '4 Soft Layers',
    traitColor: PALETTE.blue,
    kidVoiceIntro:
      'Ooh, Kuih Lapis! Soft red and white layers you can peel one by one at tea time!',
    kidVoiceTrait: 'Four bouncy steamed layers stacked up neat and sweet!',
    landingSummary:
      'Bought at the pasar pagi and usually peeled apart one stripe at a time. Each red or white layer is one press of the yellow button.',
  },
  {
    id: 'bunga-melur',
    shortName: 'Bunga Melur',
    englishSub: 'Garden Jasmine',
    countTotal: 5,
    traitWord: 'Sweet Smell',
    traitColor: PALETTE.yellow,
    kidVoiceIntro:
      'Aww, Bunga Melur! Take a gentle sniff—this little flower smells super sweet!',
    kidVoiceTrait: 'Snowy white petals with a bright yellow middle and a sweet garden smell!',
    landingSummary:
      'A small white jasmine that grows in a lot of courtyards. Bloomy asks for one slow sniff, which turns out to be a good way to calm a busy kid down.',
  },
];

const PIXEL_COLOR_MAP: Record<string, string> = {
  R: PALETTE.red,
  G: PALETTE.green,
  Y: PALETTE.yellow,
  B: PALETTE.blue,
  E: PALETTE.beige,
  W: PALETTE.white,
  K: PALETTE.ink,
};

/**
 * Custom Hand-Crafted 16×16 Pixel-Art Sprites (Zero Stock Emoji!)
 */
const SPRITE_GRIDS: Record<MalaysianItem['id'] | 'sprout' | 'sprout-oops' | 'shield', string[]> = {
  // 1. Bunga Raya (5-petal red hibiscus with yellow stamen + green leaf)
  'bunga-raya': [
    '.....KKKKKK.....',
    '....KRRRRRRK....',
    '...KRRRRRRRRK...',
    '.KKKRRRRRRRRKKK.',
    'KRRRRRRKKRRRRRRK',
    'KRRRRRKYKKRRRRRK',
    'KRRRRKKYYKRRRRRK',
    '.KKRRKYYYKKRRKK.',
    '..KRRKKKKKKRRK..',
    '.KRRRRRKKRRRRRK.',
    '.KRRRRRKKRRRRRK.',
    '..KKKKKGGKKKKK..',
    '.....KKGGKK.....',
    '....KGGGGK......',
    '.....KKKK.......',
    '................',
  ],

  // 2. Rambutan (hairy bright red shell + green whiskers + white juicy peek)
  rambutan: [
    '....KGK..KGK....',
    '..KGKRKKKKRKGK..',
    '.KRKRRRRRRRRKRK.',
    '..KRRRRRRRRRRK..',
    'KGKRRRKKKKRRRKGG',
    '.KRRRKWWWWKRRRK.',
    'KRKRRKWWWWKRRKRK',
    '.KRRRKWWWWKRRRK.',
    'KGKRRRKKKKRRRKGK',
    '..KRRRRRRRRRRK..',
    '.KRKRRRRRRRRKRK.',
    '..KGKRKKKKRKGK..',
    '....KGK..KGK....',
    '................',
    '................',
    '................',
  ],

  // 3. Kuih Lapis (classic Malaysian red & white layered kuih on a blue plate)
  'kuih-lapis': [
    '................',
    '................',
    '...KKKKKKKKKK...',
    '..KRRRRRRRRRRK..',
    '..KRRRRRRRRRRK..',
    '..KKKKKKKKKKKK..',
    '..KWWWWWWWWWWK..',
    '..KKKKKKKKKKKK..',
    '..KRRRRRRRRRRK..',
    '..KKKKKKKKKKKK..',
    '..KWWWWWWWWWWK..',
    '.KKKKKKKKKKKKKK.',
    'KBBBBBBBBBBBBBBK',
    '.KKKKKKKKKKKKKK.',
    '................',
    '................',
  ],

  // 4. Bunga Melur (white star jasmine with bright yellow center + green leaves)
  'bunga-melur': [
    '......KKKK......',
    '.....KWWWWK.....',
    '..KKKKWWWWKKKK..',
    '.KWWWWWWWWWWWWK.',
    '.KWWWWKKKKWWWWK.',
    '..KKWKYWWYKWWK..',
    '..KWWKYYYYKWWK..',
    '.KWWWWKKKKWWWWK.',
    '.KWWWWWWWWWWWWK.',
    '..KKKKWWWWKKKK..',
    '...KGGKWWKGGK...',
    '..KGGGKWWKGGGK..',
    '...KKKK..KKKK...',
    '................',
    '................',
    '................',
  ],

  // Friendly Pixel Sprout Buddy ("Bloomy")
  sprout: [
    '....KKK..KKK....',
    '...KGGK..KGGK...',
    '...KGGGKKGGGK...',
    '....KKKKKKKK....',
    '...KKKKKKKKKK...',
    '..KGGGGGGGGGGK..',
    '.KGGGGGGGGGGGGK.',
    '.KGGKKGGGGKKGGK.',
    '.KGGKKGGGGKKGGK.',
    '.KGGGGGGGGGGGGK.',
    '.KGGRRGGGGRRGGK.',
    '.KGGGKKKKKKGGGK.',
    '..KGGGGGGGGGGK..',
    '...KKKKKKKKKK...',
    '................',
    '................',
  ],

  // Calm "Oops" Sprout Buddy
  'sprout-oops': [
    '....KKK..KKK....',
    '...KGGK..KGGK...',
    '...KGGGKKGGGK...',
    '....KKKKKKKK....',
    '...KKKKKKKKKK...',
    '..KYYYYYYYYYYK..',
    '.KYYYYYYYYYYYYK.',
    '.KYYKKYYYYKKYYK.',
    '.KYYKKYYYYKKYYK.',
    '.KYYYYYYYYYYYYK.',
    '.KYYYYYKKYYYYYK.',
    '.KYYYYKWWKYYYYK.',
    '..KYYYYKKYYYYK..',
    '...KKKKKKKKKK...',
    '................',
    '................',
  ],

  // Safety Stop Shield Pixel Sprite
  shield: [
    '....KKKKKKKK....',
    '..KKRRRRRRRRKK..',
    '.KRRRRRRRRRRRRK.',
    '.KRRRRWWWWWRRRK.',
    '.KRRRRWWWWWRRRK.',
    '.KRRRRWWWWWRRRK.',
    '.KRRRRWWWWWRRRK.',
    '.KRRRRRRRRRRRRK.',
    '..KRRRRWWWRRRK..',
    '..KRRRRWWWRRRK..',
    '...KRRRRRRRRK...',
    '....KKRRRRKK....',
    '......KKKK......',
    '................',
    '................',
    '................',
  ],
};

export const PixelSprite: React.FC<{
  name: keyof typeof SPRITE_GRIDS;
  size?: number;
}> = ({ name, size = 160 }) => {
  const grid = SPRITE_GRIDS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className="pixel-svg"
      role="img"
      aria-label={name}
    >
      {grid.map((row, y) =>
        Array.from(row).map((ch, x) => {
          const fill = PIXEL_COLOR_MAP[ch];
          if (!fill) return null;
          return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
        })
      )}
    </svg>
  );
};

/** Clean, Bold Custom Vector Icons for Huge Hardware Buttons (Zero Stock Emoji!) */
export const HardwareIcon: React.FC<{
  kind: 'speaker' | 'camera' | 'star' | 'home' | 'grid' | 'shield' | 'arrow';
  size?: number;
  color?: string;
}> = ({ kind, size = 28, color = '#1A211B' }) => {
  if (kind === 'speaker') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M4 9H8L14 4V20L8 15H4V9Z"
          fill={color}
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M18 8.5C19.5 10 19.5 14 18 15.5"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === 'camera') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="6" width="18" height="14" rx="3" stroke={color} strokeWidth="2.5" />
        <circle cx="12" cy="13" r="4" fill={color} />
        <path d="M8 6L9.5 3.5H14.5L16 6" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3L14.9 8.8L21.3 9.7L16.6 14.2L17.7 20.6L12 17.6L6.3 20.6L7.4 14.2L2.7 9.7L9.1 8.8L12 3Z"
          fill={color}
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'home') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M4 10.5L12 4L20 10.5V19.5H14.5V14H9.5V19.5H4V10.5Z"
          fill={color}
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'grid') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" fill={color} />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" fill={color} />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" fill={color} />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" fill={color} />
      </svg>
    );
  }
  if (kind === 'shield') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3L19 6V11.5C19 16.2 15.9 19.8 12 21C8.1 19.8 5 16.2 5 11.5V6L12 3Z"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M5 12H19M13 6L19 12L13 18"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};
