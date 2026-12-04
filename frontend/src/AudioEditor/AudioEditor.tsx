import { type ReactElement } from "react";
import type WaveSurfer from 'wavesurfer.js';
import { playSVG, stopSVG, pauseSVG, toEndSVG, toBeginningSVG, seekBackSVG, seekForwardSVG } from "../assets/constSVG/svg";

interface AudioEditorProps {
  isPlaying: boolean,
  wavesurfer: WaveSurfer | null,
  children: ReactElement,
}

function AudioEditor({ isPlaying, wavesurfer, children }: AudioEditorProps) {
  const onPlayPause = () => {
    wavesurfer && wavesurfer.playPause();
  }

  return (
    <main className='audioEditor'>
      <div className='toolPanel'>
        <div className='toolGroup bordered'>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.stop()}}
          >
            {stopSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.seekTo(0)}}
          >
            {toBeginningSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.setTime(wavesurfer.getCurrentTime() - 5)}}
          >
            {seekBackSVG}
          </button>
          <button
            className='toolButton'
            onClick={onPlayPause}
          >
            {isPlaying ? pauseSVG : playSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.setTime(wavesurfer.getCurrentTime() + 5)}}
          >
            {seekForwardSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.seekTo(1)}}
          >{toEndSVG}</button>
        </div>
        <div className='toolGroup bordered'>
          <button>
            Вирізати
          </button>
          <button>
            Вставити тишу
          </button>
        </div>
      </div>
      <div className='bordered'>
        {children}
      </div>
    </main>
  );
}

export default AudioEditor;