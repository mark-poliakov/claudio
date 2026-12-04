import WavesurferPlayer from '@wavesurfer/react';
import './App.css';
import AudioEditor from './AudioEditor/AudioEditor';
import Header from './components/Header';
import type WaveSurfer from 'wavesurfer.js';
import { useState } from 'react';
// import { useAppSelector } from './app/hooks';

function App() {
  const [wavesurfer, setWavesurfer] = useState<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const onReady = (ws: WaveSurfer) => {
    setWavesurfer(ws);
    setIsPlaying(false);
  };
  // const currentTrackUrl = useAppSelector((state) => state.audioEditor.currentTrackUrl);

  return (
    <>
      <Header wavesurfer={wavesurfer}/>
      <AudioEditor isPlaying={isPlaying} wavesurfer={wavesurfer}>
        <WavesurferPlayer
          waveColor={"violet"}
          onReady={onReady}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          url='/PresentNewDrums.mp3'
        />
      </AudioEditor>
    </>
  );
}

export default App;
