import type WaveSurfer from "wavesurfer.js";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { removeRegion } from "../edits/RemoveRegion";
import { commitEdit } from "../audioEditorSlice";

interface RemoveFragmentButtonProps {
  handleRemoveRegion: () => void,
  wavesurfer: WaveSurfer | null,
}

function RemoveFragmentButton({ handleRemoveRegion, wavesurfer }: RemoveFragmentButtonProps) {
  const selectedRegion = useAppSelector((state) => state.audioEditor.selectedRegion);
  
  const dispatch = useAppDispatch();

  const handleRemoveFragment = async () => {
    const region = selectedRegion;
    if (!region) {
      return;
    }
    if (!wavesurfer) {
      return;
    }
    const current = wavesurfer.getDecodedData();
    if (!current) {
      return;
    }
    const next = await removeRegion(current, region);
    dispatch(commitEdit({ next, wavesurfer }))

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