import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import type WaveSurfer from "wavesurfer.js";
import { applyNormalize, applyNormalizeToRegion } from "../edits/applyNormalize";
import { commitEdit } from "../audioEditorSlice";

type effects = 'normalize' | 'none';

interface EffectsScreenProps {
  wavesurfer: WaveSurfer | null,
  handleCloseModal: () => void,
}

function EffectsScreen({ wavesurfer, handleCloseModal }: EffectsScreenProps) {
  const [targetPeakDb, setTargetPeakDb] = useState(-1);
  const [selectedEffect, setSelectedEffect] = useState<effects>('none');
  const [scope, setScope] = useState<'all' | 'region'>('all');
  
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const selectedRegion = useAppSelector((state) => state.audioEditor.selectedRegion);

  const dispatch = useAppDispatch();

  const handleApplyNormalize = async () => {
      if (!currentBuffer) {
        return;
      }
      if (!wavesurfer) {
        return;
      }
      const next =
        scope === 'region' && selectedRegion
          ? await applyNormalizeToRegion(currentBuffer, selectedRegion, targetPeakDb)
          : await applyNormalize(currentBuffer, targetPeakDb);
      dispatch(commitEdit({ next, wavesurfer }));
      handleCloseModal();
    };

  return (
    <>
      <div className='effectsContainer'>
        <aside className='effectsList'>
          <p onClick={() => {setSelectedEffect('normalize')}} className={`${selectedEffect === 'normalize' && 'active'}`} >Нормалізація</p>
        </aside>
        {selectedEffect === 'normalize' && (
          <>
            <div className='effectSettings'>
              <p>Охоплення ефекту</p>
              <label>
                <input
                  type="radio"
                  checked={scope === 'all'}
                  onChange={() => setScope('all')}
                /> Все аудіо
              </label>
              <label>
                <input
                  type="radio"
                  checked={scope === 'region'}
                  disabled={!selectedRegion}
                  onChange={() => setScope('region')}
                /> Вибрана область
              </label>
              <div>
                <span>Пікова гучність:</span>
                <input
                  type="number"
                  max={10}
                  min={-10}
                  step={0.1}
                  name="targetPeakInput"
                  id='targetPeak'
                  value={targetPeakDb}
                  onChange={(event) => {setTargetPeakDb(parseFloat(event.target.value))}}
                  style={{margin: '0 0.4rem'}}
                  ></input>
                <span>Дб</span>
              </div>
              <div className='modalButtonsContainer'>
                <button onClick={handleApplyNormalize}>Застосувати</button>
                <button onClick={() => {setSelectedEffect('none')}}>Скасувати вибір ефекту</button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default EffectsScreen;