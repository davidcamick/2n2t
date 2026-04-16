import React from 'react';
import Cutscene from '../components/Cutscene.jsx';
import { useGame } from '../store.js';
import { ArtPastLove, ArtStorm, ArtJourney, ArtReunion } from '../components/Art.jsx';

export function Cutscene1() {
  const { next, playerLetter } = useGame();
  const L = playerLetter === 'N' ? <span className="ln">n</span> : <span className="lt">t</span>;
  const frames = [
    {
      art: <ArtPastLove />,
      text: (
        <>
          After the first taste of freedom, {L} fell for a pretty vowel named <em>e</em>.
          It was sweet, it was <em>fun</em> — until it wasn't. <em>e</em> left without a note.
        </>
      ),
    },
    {
      art: <ArtPastLove />,
      text: (
        <>
          "I'm just a single letter," {L} whispered. "How can I ever be <em>enough</em>?"
        </>
      ),
    },
  ];
  return <Cutscene frames={frames} onDone={next} chapter="Interlude · Past Love" />;
}

export function Cutscene2() {
  const { next } = useGame();
  const frames = [
    {
      art: <ArtStorm />,
      text: (
        <>
          Then came the storm. The newspapers went grey, the sentences got shorter.
          Whole paragraphs were lost. Some letters never came home.
        </>
      ),
    },
    {
      art: <ArtStorm />,
      text: (
        <>
          In the silence after, there was only one thing left to do. <em>Keep going.</em>
        </>
      ),
    },
  ];
  return <Cutscene frames={frames} onDone={next} chapter="Interlude · The Storm" />;
}

export function Cutscene3() {
  const { next } = useGame();
  const frames = [
    {
      art: <ArtJourney />,
      text: (
        <>
          The road stretched long. One foot after another — through <em>syllables</em>,
          over <em>commas</em>, under the big bright <em>question marks</em> of the sky.
        </>
      ),
    },
    {
      art: <ArtJourney />,
      text: (
        <>
          And then, on the horizon… something familiar. A shape. A sound.
          <em>A twin.</em>
        </>
      ),
    },
  ];
  return <Cutscene frames={frames} onDone={next} chapter="Interlude · The Journey" />;
}

export function FinaleCutscene({ onDoneOverride }) {
  const { next } = useGame();
  const frames = [
    {
      art: <ArtReunion />,
      text: (
        <>
          Two <span className="ln">n</span>'s. Two <span className="lt">t</span>'s.
          Finally. <em>Together.</em>
        </>
      ),
    },
    {
      art: <ArtReunion />,
      text: (
        <>
          But what, after all this, could they possibly <em>spell?</em>
        </>
      ),
    },
  ];
  return <Cutscene frames={frames} onDone={onDoneOverride || next} chapter="Reunion" />;
}
