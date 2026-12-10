import { useEffect, useState, type ReactElement } from "react";
import type WaveSurfer from 'wavesurfer.js';
import { playSVG, stopSVG, pauseSVG, toEndSVG, toBeginningSVG, seekBackSVG, seekForwardSVG } from "../assets/constSVG/svg";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { clearSelectedRegion } from "./audioEditorSlice";
import { regions } from "../main";
import RemoveFragmentButton from "./buttons/RemoveFragmentButton";
import InsertSilenceButton from "./buttons/InsertSilenceButton";
import UndoButton from "./buttons/UndoButton";
import RedoButton from "./buttons/RedoButton";
import RecordButton from "./buttons/RecordButton";

interface AudioEditorProps {
  isPlaying: boolean,
  wavesurfer: WaveSurfer | null,
  children: ReactElement,
}

function AudioEditor({
  isPlaying,
  wavesurfer,
  children,
}: AudioEditorProps) {
  const handlePlayPause = () => {
    if (wavesurfer) wavesurfer.playPause();
  };

  const selectedRegion = useAppSelector((state) => state.audioEditor.selectedRegion);
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const dispatch = useAppDispatch();
  const disableButtons = !wavesurfer || !currentBuffer || wavesurfer.getDuration() <= 0;

  const handleRemoveSelectedRegion = () => {
    if (!selectedRegion) return;

    const region = regions.getRegions().find(({ id }) => id === selectedRegion.id);
    if (region) {
      region.remove();
    } else {
      dispatch(clearSelectedRegion());
    }
  };

  const [volumePrecents, setVolumePercents] = useState<number>(50);
  useEffect(() => {
    if (wavesurfer) wavesurfer.setVolume(volumePrecents / 100.0);
  }, [volumePrecents, wavesurfer]);

  return (
    <main className='audioEditor'>
      <div className='toolPanel'>
        <div className='toolGroup bordered'>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.stop()}}
            disabled={disableButtons}
          >
            {stopSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.seekTo(0)}}
            disabled={disableButtons}
          >
            {toBeginningSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.setTime(wavesurfer.getCurrentTime() - 5)}}
            disabled={disableButtons}
          >
            {seekBackSVG}
          </button>
          <button
            className='toolButton'
            onClick={handlePlayPause}
            disabled={disableButtons}
          >
            {isPlaying ? pauseSVG : playSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.setTime(wavesurfer.getCurrentTime() + 5)}}
            disabled={disableButtons}
          >
            {seekForwardSVG}
          </button>
          <button
            className='toolButton'
            onClick={() => {wavesurfer?.seekTo(1)}}
            disabled={disableButtons}
          >{toEndSVG}</button>
          <UndoButton wavesurfer={wavesurfer} />
          <RedoButton wavesurfer={wavesurfer} />
          <RecordButton />
        </div>
        <div className='toolGroup bordered'>
          <RemoveFragmentButton handleRemoveRegion={handleRemoveSelectedRegion} wavesurfer={wavesurfer}/>
          <InsertSilenceButton handleRemoveRegion={handleRemoveSelectedRegion} wavesurfer={wavesurfer} disabled={disableButtons}/>
        </div>
        <div className='toolGroup bordered'>
          <button
            disabled={selectedRegion === null}
            onClick={handleRemoveSelectedRegion}
          >
            Очистити
          </button>
        </div>
        <div className='toolGroup'>
          <p>Тривалість: {wavesurfer?.getCurrentTime().toFixed(1)} / {wavesurfer?.getDuration().toFixed(1)}</p>
        </div>
      </div>
      <div className='waveformWrapper bordered'>
        {children}
        {!currentBuffer && (
          <p className="waveformEmptyMessage">Імпортуйте або запишіть аудіо, щоб почати редагування</p>
        )}
      </div>
      <div className='audioSettings'>
        <p style={{display: 'inline', textAlign: 'center'}}>Гучність</p>
        <input
          className='volumeRange'
          color="black"
          type='range'
          min={0}
          max={100}
          value={volumePrecents}
          onChange={(event) => {setVolumePercents(parseInt(event.target.value))}}></input>
      </div>
    </main>
  );
}

export default AudioEditor;