import { useState } from "react";
import { record } from "../../main";
import { recordProgressSVG, recordSVG } from "../../assets/constSVG/svg";

function RecordButton() {
  const [isRecording, setIsRecording] = useState(false);
  
  const handleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      record.stopRecording();
    } else {
      setIsRecording(true);
      await record.startRecording();
    }
  }

  return (
    <button
      className='toolButton'
      onClick={handleRecording}
    >{isRecording ? recordProgressSVG : recordSVG}</button>
  );
}

export default RecordButton;