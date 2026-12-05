import { useWavesurfer } from '@wavesurfer/react';
import './App.css';
import AudioEditor from './AudioEditor/AudioEditor';
import Header from './components/Header';
import { useEffect, useRef, useState } from 'react';

function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { wavesurfer } = useWavesurfer({
    container: containerRef,
    waveColor: 'violet',
  });
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!wavesurfer) return;

    const unsubscribeReady = wavesurfer.on('ready', () => {
      console.log('wavesurfer is rady');
      setIsPlaying(false);
    });
    const unsubscribePlay = wavesurfer.on('play', () => setIsPlaying(true));
    const unsubscribePause = wavesurfer.on('pause', () => setIsPlaying(false));

    return () => {
      unsubscribeReady();
      unsubscribePlay();
      unsubscribePause();
    };
  }, [wavesurfer]);

  return (
    <>
      <Header wavesurfer={wavesurfer}/>
      <AudioEditor isPlaying={isPlaying} wavesurfer={wavesurfer}>
        <div ref={containerRef} />
      </AudioEditor>
    </>
  );
}

export default App;
