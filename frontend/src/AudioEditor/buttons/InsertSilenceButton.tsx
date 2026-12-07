import type WaveSurfer from "wavesurfer.js";
import { insertSilence } from "../edits/insertSilence";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { commitEdit } from "../audioEditorSlice";
import { useState } from "react";
import Modal from "../../components/Modal";

interface InsertSilenceButtonProps {
  handleRemoveRegion: () => void,
  wavesurfer: WaveSurfer | null,
  disabled: boolean
}

function InsertSilenceButton({ handleRemoveRegion, wavesurfer, disabled }: InsertSilenceButtonProps) {
  const maxDurationSeconds = 120;
  const [durationSeconds, setDurationSeconds] = useState(0);
  
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  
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
    handleCloseModal();
  };

  const [isModalShown, setIsModalShow] = useState(false);
  
  const handleCloseModal = () => {
    setIsModalShow(false);
  }

  return (
    <>
      <button
        onClick={() => {setIsModalShow(true)}}
        disabled={disabled}
      >
        Вставити тишу
      </button>
      {isModalShown && (
        <Modal handleClose={handleCloseModal}>
          <>
            <h2>Параметри</h2>
            <span style={{display: 'block', margin: '0 auto', textAlign: 'center'}}>
              Довжина тиші:
              <input
                type='number'
                min={0}
                max={maxDurationSeconds}
                step={0.1}
                width='auto'
                value={durationSeconds}
                onChange={(event) => setDurationSeconds(parseFloat(event.target.value))}
                style={{margin: '0 0.4rem'}}
              ></input>
              секунд
            </span>
            <div className='modalButtonsContainer'>
              <button onClick={handleInsertSilence}>Вставити тишу</button>
              <button onClick={handleCloseModal}>Закрити</button>
            </div>
          </>
        </Modal>
      )}
    </>
  );
}

export default InsertSilenceButton;