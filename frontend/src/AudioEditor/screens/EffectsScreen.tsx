import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import type WaveSurfer from "wavesurfer.js";
import { commitEdit } from "../audioEditorSlice";
import { renderEditOperations } from "../../features/project/editOperations";
import { audioBufferToWavBlob } from "../helpers/helpers";

type effects = 'normalize' | 'none';

interface EffectsScreenProps {
  wavesurfer: WaveSurfer | null,
  handleCloseModal: () => void,
}

function EffectsScreen({ wavesurfer, handleCloseModal }: EffectsScreenProps) {
  const [targetPeakDb, setTargetPeakDb] = useState(-1);
  const [selectedEffect, setSelectedEffect] = useState<effects>('none');

  const selectedRegion = useAppSelector((state) => state.audioEditor.selectedRegion);
  const [scope, setScope] = useState<'all' | 'region'>(selectedRegion ? 'region' : 'all');
  
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const source = useAppSelector((state) => state.audioEditor.source);
  const undoStack = useAppSelector((state) => state.audioEditor.editHistory.undoStack);

  const dispatch = useAppDispatch();

  const handleApplyNormalize = async () => {
      if (!currentBuffer) {
        return;
      }
      if (!wavesurfer) {
        return;
      }
      const operation = {
        id: crypto.randomUUID(),
        type: 'normalize' as const,
        targetPeakDb,
        scope,
        ...(scope === 'region' && selectedRegion ? { region: selectedRegion } : {}),
      };
      const next = source
        ? await renderEditOperations(source, [...undoStack, operation])
        : currentBuffer;
      dispatch(commitEdit({ next, operation }));
      await wavesurfer.loadBlob(audioBufferToWavBlob(next));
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
              <div className="parameterWrapper">
                <p className='parameterTitle' >Охоплення ефекту:</p>
                <label className="flexLeft">
                  <input
                    type="radio"
                    checked={scope === 'all'}
                    onChange={() => setScope('all')}
                  /> Все аудіо
                </label>
                <label className="flexLeft">
                  <input
                    type="radio"
                    checked={scope === 'region'}
                    disabled={!selectedRegion}
                    onChange={() => setScope('region')}
                  /> Вибрана область
                </label>
              </div>
              <div className="parameterInput">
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