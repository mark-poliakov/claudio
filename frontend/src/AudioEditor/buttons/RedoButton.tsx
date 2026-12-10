import type WaveSurfer from "wavesurfer.js";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { redo } from "../audioEditorSlice";
import { redoSVG } from "../../assets/constSVG/svg";
import { renderEditOperations } from "../../features/project/editOperations";
import { audioBufferToWavBlob } from "../helpers/helpers";

interface RedoButtonProps {
  wavesurfer: WaveSurfer | null,
}

function RedoButton({ wavesurfer }: RedoButtonProps) {
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  const source = useAppSelector((state) => state.audioEditor.source);
  
  const dispatch = useAppDispatch();
  
  const handleRedo = async () => {
    if (!wavesurfer) {
      return;
    }
    if (!source) return;
    const operation = editHistory.redoStack.at(-1);
    if (!operation) return;
    const nextOperations = [...editHistory.undoStack, operation];
    const next =
      nextOperations.length > 0
        ? await renderEditOperations(source, nextOperations)
        : await renderEditOperations(source, []);
    dispatch(redo({ next }));
    await wavesurfer.loadBlob(audioBufferToWavBlob(next));
  };

  return (
    <button className='toolButton' disabled={!editHistory.canRedo} onClick={handleRedo}>
      {redoSVG}
    </button>
  );
}

export default RedoButton;