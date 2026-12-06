import type WaveSurfer from "wavesurfer.js";
import { insertSilence } from "../edits/InsertSilence";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { commitEdit } from "../audioEditorSlice";
import { useState } from "react";

interface InsertSilenceButtonProps {
  handleRemoveRegion: () => void,
  wavesurfer: WaveSurfer | null,
}

function InsertSilenceButton({ handleRemoveRegion, wavesurfer }: InsertSilenceButtonProps) {
  const maxDurationSeconds = 120;
  const [durationSeconds, setDurationSeconds] = useState(0);
  
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBufferRef?.current);
  
  const dispatch = useAppDispatch();

  const handleInsertSilence = () => {
    if (durationSeconds <= 0 || durationSeconds > maxDurationSeconds) {
      console.log(`Duration of silence should be between 0 and ${maxDurationSeconds} seconds`);
      return;
    }
    
    if (!currentBuffer) {
      return;
    }
    if (!wavesurfer) {
      return;
    }
    const at = wavesurfer.getCurrentTime();
    const next = insertSilence(currentBuffer, at, durationSeconds);
    dispatch(commitEdit({ next, wavesurfer }));
    handleRemoveRegion();
    setDurationSeconds(0);
  };
  
  return (
    <div className="bordered">
      <button
        onClick={handleInsertSilence}
      >
        Вставити тишу
      </button>
      <span>
        довжиною
        <input
          type='number'
          min={0}
          max={maxDurationSeconds}
          width='auto'
          value={durationSeconds}
          onChange={(event) => setDurationSeconds(parseFloat(event.target.value))}></input>
        секунд
      </span>
    </div>
  );
}

export default InsertSilenceButton;