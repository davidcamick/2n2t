import React from 'react';
import Cutscene from '../components/Cutscene.jsx';
import { useGame } from '../store.js';
import { ArtHospital, ArtSeparation, ArtChildhood, ArtAdult } from '../components/Art.jsx';

export default function Intro() {
  const { next } = useGame();

  const frames = [
    {
      art: <ArtHospital />,
      text: (
        <>
          In a small, buzzing hospital on the edge of the alphabet, <br />
          two <span className="ln">n</span>'s and two <span className="lt">t</span>'s were born on the same sleepy Tuesday.
        </>
      ),
    },
    {
      art: <ArtSeparation />,
      text: (
        <>
          But the letters were <em>separated at birth</em> — sent to opposite corners of the dictionary.
          Destiny, however, had other plans.
        </>
      ),
    },
    {
      art: <ArtChildhood />,
      text: (
        <>
          Growing up, they made do with little words — <em>not</em>, <em>two</em>, <em>tilt</em>, <em>novel</em>.
          Fun, sure… but they longed to be part of something <em>bigger</em>.
        </>
      ),
    },
    {
      art: <ArtChildhood />,
      text: (
        <>
          They dreamed of words like <em>little</em>, <em>funny</em>, <em>kitten</em>, <em>button</em>.
          Words that needed <span className="ln">two n's</span>. Words that needed <span className="lt">two t's</span>.
        </>
      ),
    },
    {
      art: <ArtAdult />,
      text: (
        <>
          Now, at twenty years old — tired of being halves — they set out on a journey
          to find the only thing that could make them whole: <em>each other</em>.
        </>
      ),
    },
  ];

  return <Cutscene frames={frames} onDone={next} chapter="Prologue" />;
}
