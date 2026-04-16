import React from 'react';
import { useGame } from './store.js';
import Title from './scenes/Title.jsx';
import Intro from './scenes/Intro.jsx';
import Choose from './scenes/Choose.jsx';
import Game1 from './scenes/Game1.jsx';
import Game2 from './scenes/Game2.jsx';
import Game3 from './scenes/Game3.jsx';
import Game4 from './scenes/Game4.jsx';
import { Cutscene1, Cutscene2, Cutscene3, FinaleCutscene } from './scenes/Cutscenes.jsx';
import Finale from './scenes/Finale.jsx';
import Credits from './scenes/Credits.jsx';

export default function App() {
  const { scene } = useGame();
  switch (scene) {
    case 'title': return <Title />;
    case 'intro': return <Intro />;
    case 'choose': return <Choose />;
    case 'game1': return <Game1 />;
    case 'cutscene1': return <Cutscene1 />;
    case 'game2': return <Game2 />;
    case 'cutscene2': return <Cutscene2 />;
    case 'game3': return <Game3 />;
    case 'cutscene3': return <Cutscene3 />;
    case 'game4': return <Game4 />;
    case 'finale': return <FinaleWithIntro />;
    case 'credits': return <Credits />;
    default: return <Title />;
  }
}

function FinaleWithIntro() {
  // Show the reunion cutscene then the Bennett spelling scene
  const { next } = useGame();
  const [shown, setShown] = React.useState(false);
  if (!shown) return <FinaleCutscene onDoneOverride={() => setShown(true)} />;
  return <Finale />;
}
