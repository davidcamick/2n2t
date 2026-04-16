import { create } from 'zustand';

// Game flow:
// title -> intro -> choose -> game1 -> cutscene1 -> game2 -> cutscene2 -> game3 -> cutscene3 -> game4 -> finale -> credits
export const SCENES = [
  'title',
  'intro',
  'choose',
  'game1',
  'cutscene1',
  'game2',
  'cutscene2',
  'game3',
  'cutscene3',
  'game4',
  'finale',
  'credits',
];

export const useGame = create((set, get) => ({
  scene: 'title',
  playerLetter: null, // 'N' or 'T'
  collected: 0,
  setScene: (scene) => set({ scene }),
  next: () => {
    const idx = SCENES.indexOf(get().scene);
    const nextScene = SCENES[Math.min(idx + 1, SCENES.length - 1)];
    set({ scene: nextScene });
  },
  choose: (letter) => set({ playerLetter: letter, scene: 'game1' }),
  reset: () => set({ scene: 'title', playerLetter: null, collected: 0 }),
}));
