/**
 * Bridges the COCO-SSD label set and the vocabulary. The model knows nothing
 * about German, and the vocabulary knows nothing about the model.
 *
 * Several ids mean the label is ambiguous in German, so the learner is asked
 * which object they are really looking at. Labels that are absent here are
 * reported as "not in the word list" rather than guessed at.
 */
export const LABEL_TO_WORD_IDS: Readonly<Record<string, readonly string[]>> = {
  person: ['person', 'mensch'],
  bicycle: ['fahrrad'],
  car: ['auto'],
  bus: ['bus'],
  train: ['zug'],
  bench: ['bank'],
  bird: ['vogel'],
  cat: ['katze'],
  dog: ['hund'],
  backpack: ['rucksack'],
  umbrella: ['regenschirm'],
  handbag: ['handtasche', 'tasche'],
  tie: ['krawatte'],
  suitcase: ['koffer'],
  'sports ball': ['ball'],
  bottle: ['flasche'],
  'wine glass': ['weinglas', 'glas'],
  cup: ['tasse', 'becher', 'glas'],
  fork: ['gabel'],
  knife: ['messer'],
  spoon: ['loeffel'],
  bowl: ['schuessel'],
  banana: ['banane'],
  apple: ['apfel'],
  orange: ['orange'],
  carrot: ['karotte'],
  pizza: ['pizza'],
  cake: ['kuchen'],
  chair: ['stuhl'],
  couch: ['sofa'],
  'potted plant': ['pflanze'],
  bed: ['bett'],
  'dining table': ['tisch'],
  toilet: ['toilette'],
  tv: ['fernseher', 'bildschirm'],
  laptop: ['laptop'],
  // COCO's "mouse" is the computer accessory, not the animal.
  mouse: ['maus'],
  remote: ['fernbedienung'],
  keyboard: ['tastatur'],
  'cell phone': ['handy'],
  microwave: ['mikrowelle'],
  oven: ['backofen'],
  toaster: ['toaster'],
  sink: ['spuele', 'waschbecken'],
  refrigerator: ['kuehlschrank'],
  book: ['buch'],
  clock: ['uhr', 'wecker'],
  vase: ['vase'],
  scissors: ['schere'],
  'teddy bear': ['teddybaer'],
  toothbrush: ['zahnbuerste'],
};

export function wordIdsForLabel(label: string): readonly string[] {
  return Object.hasOwn(LABEL_TO_WORD_IDS, label) ? LABEL_TO_WORD_IDS[label]! : [];
}
