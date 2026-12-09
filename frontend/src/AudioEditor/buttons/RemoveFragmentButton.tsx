import type WaveSurfer from "wavesurfer.js";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { commitEdit } from "../audioEditorSlice";
import { renderEditOperations } from "../../features/project/editOperations";
import { audioBufferToWavBlob } from "../helpers/helpers";

interface RemoveFragmentButtonProps {
  handleRemoveRegion: () => void,
  wavesurfer: WaveSurfer | null,
}

function RemoveFragmentButton({ handleRemoveRegion, wavesurfer }: RemoveFragmentButtonProps) {
  const selectedRegion = useAppSelector((state) => state.audioEditor.selectedRegion);
  const source = useAppSelector((state) => state.audioEditor.source);
  const undoStack = useAppSelector((state) => state.audioEditor.editHistory.undoStack);
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  
  const dispatch = useAppDispatch();

  const handleRemoveFragment = async () => {
    const region = selectedRegion;
    if (!region) {
      return;
    }
    if (!wavesurfer) {
      return;
    }
    if (!currentBuffer) return;
    const operation = {
      id: crypto.randomUUID(),
      type: 'remove-region' as const,
      start: region.start,
      end: region.end,
    };
    const next = source
      ? await renderEditOperations(source, [...undoStack, operation])
      : currentBuffer;
    dispatch(commitEdit({ next, operation }));
    await wavesurfer.loadBlob(audioBufferToWavBlob(next));

    handleRemoveRegion();
  }

  return (
    <button
      disabled={selectedRegion === null}
      onClick={handleRemoveFragment}
    >
      Вирізати
    </button>
  );
}

export default RemoveFragmentButton;