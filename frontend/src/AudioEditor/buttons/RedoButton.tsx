import type WaveSurfer from "wavesurfer.js";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { redo } from "../audioEditorSlice";

interface RedoButtonProps {
  wavesurfer: WaveSurfer | null,
}

function RedoButton({ wavesurfer }: RedoButtonProps) {
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  
  const dispatch = useAppDispatch();
  
  const handleRedo = async () => {
    if (!wavesurfer) {
      return;
    }
    dispatch(redo({ wavesurfer }));
  };

  return (
    <button disabled={!editHistory.canRedo} onClick={handleRedo}>
      {'->'}
    </button>
  );
}

export default RedoButton;