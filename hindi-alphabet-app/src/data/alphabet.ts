export interface Word {
  word: string;
  meaning: string;
  imagePath: string;
  audioPath: string;
}

export interface Letter {
  letter: string;
  transliteration: string;
  audioPath: string;
  words: Word[];
}

export const vowels: Letter[] = [
  {
    letter: 'अ',
    transliteration: 'a',
    audioPath: '/audio/letters/a.mp3',
    words: [
      {
        word: 'अनार',
        meaning: 'Pomegranate',
        imagePath: '/images/words/anar.jpg',
        audioPath: '/audio/words/anar.mp3',
      },
      {
        word: 'अजगर',
        meaning: 'Python',
        imagePath: '/images/words/ajgar.jpg',
        audioPath: '/audio/words/ajgar.mp3',
      },
      {
        word: 'अदरक',
        meaning: 'Ginger',
        imagePath: '/images/words/adrak.jpg',
        audioPath: '/audio/words/adrak.mp3',
      },
    ],
  },
  {
    letter: 'आ',
    transliteration: 'aa',
    audioPath: '/audio/letters/aa.mp3',
    words: [
      {
        word: 'आम',
        meaning: 'Mango',
        imagePath: '/images/words/aam.jpg',
        audioPath: '/audio/words/aam.mp3',
      },
      {
        word: 'आग',
        meaning: 'Fire',
        imagePath: '/images/words/aag.jpg',
        audioPath: '/audio/words/aag.mp3',
      },
      {
        word: 'आलू',
        meaning: 'Potato',
        imagePath: '/images/words/aalu.jpg',
        audioPath: '/audio/words/aalu.mp3',
      },
    ],
  },
  {
    letter: 'इ',
    transliteration: 'i',
    audioPath: '/audio/letters/i.mp3',
    words: [
      {
        word: 'इमली',
        meaning: 'Tamarind',
        imagePath: '/images/words/imli.jpg',
        audioPath: '/audio/words/imli.mp3',
      },
      {
        word: 'इस्त्री',
        meaning: 'Iron',
        imagePath: '/images/words/istri.jpg',
        audioPath: '/audio/words/istri.mp3',
      },
      {
        word: 'इनाम',
        meaning: 'Prize',
        imagePath: '/images/words/inam.jpg',
        audioPath: '/audio/words/inam.mp3',
      },
    ],
  },
  {
    letter: 'ई',
    transliteration: 'ee',
    audioPath: '/audio/letters/ee.mp3',
    words: [
      {
        word: 'ईख',
        meaning: 'Sugarcane',
        imagePath: '/images/words/eekh.jpg',
        audioPath: '/audio/words/eekh.mp3',
      },
      {
        word: 'ईंट',
        meaning: 'Brick',
        imagePath: '/images/words/eent.jpg',
        audioPath: '/audio/words/eent.mp3',
      },
      {
        word: 'ईश्वर',
        meaning: 'God',
        imagePath: '/images/words/eeshwar.jpg',
        audioPath: '/audio/words/eeshwar.mp3',
      },
    ],
  },
  {
    letter: 'उ',
    transliteration: 'u',
    audioPath: '/audio/letters/u.mp3',
    words: [
      {
        word: 'उल्लू',
        meaning: 'Owl',
        imagePath: '/images/words/ullu.jpg',
        audioPath: '/audio/words/ullu.mp3',
      },
      {
        word: 'उपहार',
        meaning: 'Gift',
        imagePath: '/images/words/uphar.jpg',
        audioPath: '/audio/words/uphar.mp3',
      },
      {
        word: 'उस्तरा',
        meaning: 'Razor',
        imagePath: '/images/words/ustra.jpg',
        audioPath: '/audio/words/ustra.mp3',
      },
    ],
  },
  {
    letter: 'ऊ',
    transliteration: 'oo',
    audioPath: '/audio/letters/oo.mp3',
    words: [
      {
        word: 'ऊन',
        meaning: 'Wool',
        imagePath: '/images/words/oon.jpg',
        audioPath: '/audio/words/oon.mp3',
      },
      {
        word: 'ऊँट',
        meaning: 'Camel',
        imagePath: '/images/words/oonth.jpg',
        audioPath: '/audio/words/oonth.mp3',
      },
      {
        word: 'ऊदबिलाव',
        meaning: 'Otter',
        imagePath: '/images/words/oodbilao.jpg',
        audioPath: '/audio/words/oodbilao.mp3',
      },
    ],
  },
  {
    letter: 'ए',
    transliteration: 'e',
    audioPath: '/audio/letters/e.mp3',
    words: [
      {
        word: 'एक',
        meaning: 'One',
        imagePath: '/images/words/ek.jpg',
        audioPath: '/audio/words/ek.mp3',
      },
      {
        word: 'एड़ी',
        meaning: 'Heel',
        imagePath: '/images/words/edee.jpg',
        audioPath: '/audio/words/edee.mp3',
      },
      {
        word: 'एकतारा',
        meaning: 'Ektara (Instrument)',
        imagePath: '/images/words/ektara.jpg',
        audioPath: '/audio/words/ektara.mp3',
      },
    ],
  },
  {
    letter: 'ऐ',
    transliteration: 'ai',
    audioPath: '/audio/letters/ai.mp3',
    words: [
      {
        word: 'ऐनक',
        meaning: 'Spectacles',
        imagePath: '/images/words/ainak.jpg',
        audioPath: '/audio/words/ainak.mp3',
      },
      {
        word: 'ऐरावत',
        meaning: 'Airavat (Elephant)',
        imagePath: '/images/words/airavat.jpg',
        audioPath: '/audio/words/airavat.mp3',
      },
      {
        word: 'ऐलान',
        meaning: 'Announcement',
        imagePath: '/images/words/ailan.jpg',
        audioPath: '/audio/words/ailan.mp3',
      },
    ],
  },
  {
    letter: 'ओ',
    transliteration: 'o',
    audioPath: '/audio/letters/o.mp3',
    words: [
      {
        word: 'ओखली',
        meaning: 'Mortar',
        imagePath: '/images/words/okhli.jpg',
        audioPath: '/audio/words/okhli.mp3',
      },
      {
        word: 'ओस',
        meaning: 'Dew',
        imagePath: '/images/words/os.jpg',
        audioPath: '/audio/words/os.mp3',
      },
      {
        word: 'ओढ़नी',
        meaning: 'Scarf',
        imagePath: '/images/words/odhni.jpg',
        audioPath: '/audio/words/odhni.mp3',
      },
    ],
  },
  {
    letter: 'औ',
    transliteration: 'au',
    audioPath: '/audio/letters/au.mp3',
    words: [
      {
        word: 'औरत',
        meaning: 'Woman',
        imagePath: '/images/words/aurat.jpg',
        audioPath: '/audio/words/aurat.mp3',
      },
      {
        word: 'औषधि',
        meaning: 'Medicine',
        imagePath: '/images/words/aushadhi.jpg',
        audioPath: '/audio/words/aushadhi.mp3',
      },
      {
        word: 'औजार',
        meaning: 'Tools',
        imagePath: '/images/words/auzaar.jpg',
        audioPath: '/audio/words/auzaar.mp3',
      },
    ],
  },
  {
    letter: 'अं',
    transliteration: 'ang',
    audioPath: '/audio/letters/ang.mp3',
    words: [
      {
        word: 'अंगूर',
        meaning: 'Grapes',
        imagePath: '/images/words/angoor.jpg',
        audioPath: '/audio/words/angoor.mp3',
      },
      {
        word: 'अंजीर',
        meaning: 'Fig',
        imagePath: '/images/words/anjeer.jpg',
        audioPath: '/audio/words/anjeer.mp3',
      },
      {
        word: 'अंडा',
        meaning: 'Egg',
        imagePath: '/images/words/anda.jpg',
        audioPath: '/audio/words/anda.mp3',
      },
    ],
  },
  {
    letter: 'अः',
    transliteration: 'ah',
    audioPath: '/audio/letters/ah.mp3',
    words: [
      {
        word: 'नमः',
        meaning: 'Bow/Salutation',
        imagePath: '/images/words/namah.jpg',
        audioPath: '/audio/words/namah.mp3',
      },
      {
        word: 'प्रातः',
        meaning: 'Morning',
        imagePath: '/images/words/pratah.jpg',
        audioPath: '/audio/words/pratah.mp3',
      },
      {
        word: 'पुनः',
        meaning: 'Again',
        imagePath: '/images/words/punah.jpg',
        audioPath: '/audio/words/punah.mp3',
      },
    ],
  },
];
