import type WaveSurfer from "wavesurfer.js";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { undo } from "../audioEditorSlice";
import { undoSVG } from "../../assets/constSVG/svg";
import { renderEditOperations } from "../../features/project/editOperations";
import { audioBufferToWavBlob } from "../helpers/helpers";

interface UndoButtonProps {
  wavesurfer: WaveSurfer | null,
}

function UndoButton({ wavesurfer }: UndoButtonProps) {
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  const source = useAppSelector((state) => state.audioEditor.source);
  const dispatch = useAppDispatch();

  const handleUndo = async () => {
    if (!wavesurfer) {
      return;
    }
    if (!source) return;
    const nextOperations = editHistory.undoStack.slice(0, -1);
    const next = nextOperations.length
      ? await renderEditOperations(source, nextOperations)
      : await renderEditOperations(source, []);
    dispatch(undo({ next }));
    await wavesurfer.loadBlob(audioBufferToWavBlob(next));
  };

  return (
    <button className='toolButton' disabled={!editHistory.canUndo} onClick={handleUndo}>
      {undoSVG}
    </button>
  );
}

export default UndoButton;