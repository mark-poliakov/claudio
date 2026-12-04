import WavesurferPlayer from "@wavesurfer/react";
import { useState } from "react";
import type WaveSurfer from 'wavesurfer.js';
import { playSVG, stopSVG, pauseSVG, toEndSVG, toBeginningSVG } from "../assets/constSVG/svg";
import { useAppSelector } from "../app/hooks";

function AudioEditor() {
  const [wavesurfer, setWavesurfer] = useState<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentTrackUrl = useAppSelector((state) => state.audioEditor.currentTrackUrl);

  const onReady = (ws: WaveSurfer) => {
    setWavesurfer(ws);
    setIsPlaying(false);
  };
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
            onClick={onPlayPause}
          >
            {isPlaying ? pauseSVG : playSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.seekTo(0)}}
          >
            {toBeginningSVG}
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
        <WavesurferPlayer
          waveColor={"violet"}
          onReady={onReady}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          url={currentTrackUrl}
        />
      </div>
    </main>
  );
}

export default AudioEditor;