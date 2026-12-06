import { useState } from "react";
import { audioBufferToWavBlob, encodeMp3 } from "../helpers/helpers";
import { useAppSelector } from "../../app/hooks";

interface ExportScreenProps {
  handleClose: () => void,
}

function ExportScreen({ handleClose }: ExportScreenProps) {
  const [format, setFormat] = useState<string>('mp3');
  const [filename, setFilename] = useState<string>('editedAudio');
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);

  const handleExport = async () => {
    if (!currentBuffer) {
      console.log('Current buffer is empty!');
      return;
    }
    if (!filename) {
      console.log('Filename should be not empty');
      return;
    }
    
    let blob: Blob;

    switch (format) {
      case 'wav': {
        blob = audioBufferToWavBlob(currentBuffer);
        break;
      }
      case 'mp3': {
        const { Mp3Encoder } = await import('@breezystack/lamejs');
        blob = encodeMp3(currentBuffer, Mp3Encoder);
        break;
      }
      default: {
        return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
    
    handleClose();
  }
  return (
    <>
      <h2>Експорт аудіо</h2>
      <div>
        <p style={{textAlign: 'center'}}>Виберіть формат файлу:</p>
        <select
          id="exportFormat"
          name="exportFormatDropdown"
          style={{margin: '0 auto', display: 'block'}}
          value={format}
          onChange={(event) => {setFormat(event.target.value)}}  
        >
          <option value={'wav'}>WAV</option>
          <option value={'mp3'}>MP3</option>
          {/* <option value={'flac'}>FLAC</option> */}
        </select>
        <span>Назва файлу:</span>
        <input
          type="text"
          name="filenameInput"
          id='filename'
          value={filename}
          onChange={(event) => {setFilename(event.target.value)}}
        ></input>
      </div>
      <div className='modalButtonsContainer'>
        <button onClick={handleExport}>Експортувати</button>
        <button onClick={handleClose}>Закрити</button>
      </div>
    </>
  );
}

export default ExportScreen;