import type WaveSurfer from "wavesurfer.js";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { undo } from "../audioEditorSlice";
import { undoSVG } from "../../assets/constSVG/svg";

interface UndoButtonProps {
  wavesurfer: WaveSurfer | null,
}

function UndoButton({ wavesurfer }: UndoButtonProps) {
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  const dispatch = useAppDispatch();

  const handleUndo = async () => {
    if (!wavesurfer) {
      return;
    }
    dispatch(undo({ wavesurfer }));
  };

  return (
    <button className='toolButton' disabled={!editHistory.canUndo} onClick={handleUndo}>
      {undoSVG}
    </button>
  );
}

export default UndoButton;