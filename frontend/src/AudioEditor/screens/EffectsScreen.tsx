import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import type WaveSurfer from "wavesurfer.js";
import { commitEdit } from "../audioEditorSlice";
import { renderEditOperations } from "../../features/project/editOperations";
import { audioBufferToWavBlob } from "../helpers/helpers";

type Effect = 'normalize' | 'compressor';

interface EffectsScreenProps {
  wavesurfer: WaveSurfer | null,
  handleCloseModal: () => void,
}

function EffectsScreen({ wavesurfer, handleCloseModal }: EffectsScreenProps) {
  const [targetPeakDb, setTargetPeakDb] = useState(-1);
  const [threshold, setThreshold] = useState(-24);
  const [ratio, setRatio] = useState(4);
  const [attack, setAttack] = useState(0.003);
  const [release, setRelease] = useState(0.25);
  const [knee, setKnee] = useState(30);
  const [selectedEffect, setSelectedEffect] = useState<Effect>('normalize');
  const [error, setError] = useState('');

  const selectedRegion = useAppSelector((state) => state.audioEditor.selectedRegion);
  const [scope, setScope] = useState<'all' | 'region'>(selectedRegion ? 'region' : 'all');
  
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const source = useAppSelector((state) => state.audioEditor.source);
  const undoStack = useAppSelector((state) => state.audioEditor.editHistory.undoStack);

  const dispatch = useAppDispatch();

  const handleApplyEffect = async () => {
      if (!currentBuffer) {
        return;
      }
      if (!wavesurfer) {
        return;
      }
      setError('');
      if (scope === 'region' && !selectedRegion) {
        setError('Спочатку виділіть область аудіо.');
        return;
      }
      let operation;
      if (selectedEffect === 'normalize') {
        if (!Number.isFinite(targetPeakDb) || targetPeakDb < -10 || targetPeakDb > 10) {
          setError('Цільовий рівень має бути від -10 до +10 дБ.');
          return;
        }
        operation = {
          id: crypto.randomUUID(),
          type: 'normalize' as const,
          targetPeakDb,
          scope,
          ...(scope === 'region' && selectedRegion ? { region: selectedRegion } : {}),
        };
      } else {
        operation = {
          id: crypto.randomUUID(),
          type: 'compressor' as const,
          settings: { threshold, ratio, attack, release, knee },
          scope,
          ...(scope === 'region' && selectedRegion ? { region: selectedRegion } : {}),
        };
      }
      try {
        const next = source
          ? await renderEditOperations(source, [...undoStack, operation])
          : currentBuffer;
        dispatch(commitEdit({ next, operation }));
        await wavesurfer.loadBlob(audioBufferToWavBlob(next));
        handleCloseModal();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : 'Не вдалося застосувати ефект.');
      }
    };

  return (
    <>
      <div className='effectsContainer'>
        <aside className='effectsList'>
          <button type="button" onClick={() => setSelectedEffect('normalize')} className={selectedEffect === 'normalize' ? 'active' : ''}>Нормалізація</button>
          <button type="button" onClick={() => setSelectedEffect('compressor')} className={selectedEffect === 'compressor' ? 'active' : ''}>Компресор</button>
        </aside>
        <div className="modalContentContainer">
          <div className='effectSettings'>
            <div className="parameterWrapper">
              <p className='parameterTitle'>Охоплення ефекту:</p>
              <label className="flexLeft">
                <input type="radio" checked={scope === 'all'} onChange={() => setScope('all')} /> Все аудіо
              </label>
              <label className="flexLeft">
                <input type="radio" checked={scope === 'region'} disabled={!selectedRegion} onChange={() => setScope('region')} /> Вибрана область
              </label>
            </div>
            {selectedEffect === 'normalize' ? (
              <label className="parameterInput">
                Пікова гучність:
                <input
                  type="number"
                  max={10}
                  min={-10}
                  step={0.1}
                  value={targetPeakDb}
                  onChange={(event) => setTargetPeakDb(Number(event.target.value))}
                  style={{margin: '0 0.4rem'}}
                />
                дБ
              </label>
            ) : (
              <div className="compressorParameters">
                <label>Поріг (дБ)
                  <input type="number" min={-100} max={0} step={1} value={threshold} onChange={(event) => setThreshold(Number(event.target.value))} />
                </label>
                <label>Співвідношення
                  <input type="number" min={1} max={20} step={0.1} value={ratio} onChange={(event) => setRatio(Number(event.target.value))} />
                </label>
                <label>Атака (секунди)
                  <input type="number" min={0} max={1} step={0.001} value={attack} onChange={(event) => setAttack(Number(event.target.value))} />
                </label>
                <label>Відновлення (секунди)
                  <input type="number" min={0} max={1} step={0.01} value={release} onChange={(event) => setRelease(Number(event.target.value))} />
                </label>
                <label>Коліно (Дб)
                  <input type="number" min={0} max={40} step={1} value={knee} onChange={(event) => setKnee(Number(event.target.value))} />
                </label>
              </div>
            )}
            {error && <p className="formError" role="alert">{error}</p>}
          </div>
          <div className='modalButtonsContainer'>
            <button type="button" onClick={handleApplyEffect}>Застосувати</button>
            <button type="button" onClick={handleCloseModal}>Скасувати</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default EffectsScreen;