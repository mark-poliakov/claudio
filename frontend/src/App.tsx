import { useWavesurfer } from '@wavesurfer/react';
import { type Region } from 'wavesurfer.js/plugins/regions';
import './App.css';
import AudioEditor from './AudioEditor/AudioEditor';
import Header from './components/Header';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { clearSelectedRegion, setAudioSource, setCurrentBuffer, setSelectedRegion } from './AudioEditor/audioEditorSlice';
import { useEffect, useMemo, useRef, useState } from 'react';
import { record, regions, zoom } from './main';
import { blobToBase64 } from './features/project/editOperations';

function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const plugins = useMemo(() => [regions, record, zoom], []);
  const { wavesurfer } = useWavesurfer({
    container: containerRef,
    waveColor: 'violet',
    plugins,
    height: 'auto',
    // url: '/PresentNewDrums.mp3',
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const dispatch = useAppDispatch();
  const hasAudio = Boolean(useAppSelector((state) => state.audioEditor.currentBuffer));
  const activeRegionId = useRef<string | null>(null);

  const currentBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    if (!wavesurfer) return;

    const unsubscribeReady = wavesurfer.on('ready', () => {      
      currentBufferRef.current = wavesurfer.getDecodedData();
      dispatch(setCurrentBuffer(currentBufferRef.current));
      setIsPlaying(false);
      wavesurfer.setVolume(0.5);
      wavesurfer.zoom(0);
    });
    const unsubscribePlay = wavesurfer.on('play', () => {
      setIsPlaying(true);
    });
    const unsubscribePause = wavesurfer.on('pause', () => setIsPlaying(false));

    return () => {
      unsubscribeReady();
      unsubscribePlay();
      unsubscribePause();
    };
  }, [dispatch, wavesurfer]);

  useEffect(() => {
    if (!wavesurfer) return;

    const selectRegion = (region: Region) => {
      activeRegionId.current = region.id;
      dispatch(setSelectedRegion({
        id: region.id,
        start: region.start,
        end: region.end,
      }));
    };

    const clearIfActive = (region: Region) => {
      if (activeRegionId.current !== region.id) return;
      activeRegionId.current = null;
      dispatch(clearSelectedRegion());
    };

    const unsubscribeCreated = regions.on('region-created', (region) => {
      if (!hasAudio || region.end - region.start < 0.05) {
        region.remove();
        return;
      }
      regions.getRegions()
        .filter((existingRegion) => existingRegion.id !== region.id)
        .forEach((existingRegion) => existingRegion.remove());
      selectRegion(region);
    });
    const unsubscribeClicked = regions.on('region-clicked', (region) => {
      selectRegion(region);
    });
    const unsubscribeUpdated = regions.on('region-updated', (region) => {
      if (activeRegionId.current === region.id) selectRegion(region);
    });
    const unsubscribeRemoved = regions.on('region-removed', clearIfActive);
    const disableDragSelection = hasAudio
      ? regions.enableDragSelection({
          color: 'rgba(120, 80, 220, 0.3)',
          drag: true,
          resize: true,
        }, 5)
      : undefined;
    if (!hasAudio) {
      activeRegionId.current = null;
      regions.clearRegions();
      dispatch(clearSelectedRegion());
    }

    const unsubscribeRecordEnd = record.on('record-end', (blob: Blob) => {
      if (blob.size > 50 * 1024 * 1024) {
        console.warn('Recorded audio exceeded the 50 MB limit');
        return;
      }
      void blobToBase64(blob).then((base64) => {
        dispatch(setAudioSource({
          fileName: 'microphone-recording.webm',
          mimeType: blob.type || 'audio/webm',
          size: blob.size,
          base64,
        }));
        void wavesurfer.loadBlob(blob);
      });
    })

    return () => {
      disableDragSelection?.();
      unsubscribeCreated();
      unsubscribeClicked();
      unsubscribeUpdated();
      unsubscribeRemoved();
      unsubscribeRecordEnd();
    };
  }, [dispatch, hasAudio, wavesurfer]);

  return (
    <>
      <Header wavesurfer={wavesurfer}/>
      <AudioEditor
        isPlaying={isPlaying}
        wavesurfer={wavesurfer}
      >
        <div ref={containerRef} />
      </AudioEditor>
    </>
  );
}

export default App;
