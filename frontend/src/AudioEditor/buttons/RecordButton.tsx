import { useEffect, useRef, useState } from "react";
import { record } from "../../main";
import { recordProgressSVG, recordSVG } from "../../assets/constSVG/svg";

const MAX_RECORDING_BYTES = 50 * 1024 * 1024;

function RecordButton() {
  const [isRecording, setIsRecording] = useState(false);
  const [notice, setNotice] = useState('');
  const recordedBytes = useRef(0);

  useEffect(() => {
    const unsubscribe = record.on('record-data-available', (blob) => {
      recordedBytes.current += blob.size;
      if (recordedBytes.current > MAX_RECORDING_BYTES) {
        record.stopRecording();
        setIsRecording(false);
        setNotice('Запис зупинено: перевищено ліміт 50 МБ');
      }
    });
    return unsubscribe;
  }, []);
  
  const handleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      record.stopRecording();
    } else {
      setNotice('');
      recordedBytes.current = 0;
      setIsRecording(true);
      try {
        await record.startRecording();
      } catch (reason) {
        setIsRecording(false);
        setNotice(reason instanceof Error ? reason.message : 'Не вдалося отримати доступ до мікрофона');
      }
    }
  }

  return (
    <>
      <button
        className='toolButton'
        onClick={handleRecording}
        title={notice || undefined}
      >{isRecording ? recordProgressSVG : recordSVG}</button>
      {notice && <span className="recordNotice" role="alert">{notice}</span>}
    </>
  );
}

export default RecordButton;