import { useState } from "react";
import type WaveSurfer from "wavesurfer.js";
import Modal from "./Modal";
import ExportScreen from "../AudioEditor/screens/ExportScreen";

interface HeaderProps {
  wavesurfer: WaveSurfer | null,
}

function Header({ wavesurfer }: HeaderProps) {
  const [isExportModalShown, setIsExportModalShown] = useState(false);

  return (
    <>
      {isExportModalShown && (
        <Modal handleClose={() => {setIsExportModalShown(false)}}>
          <ExportScreen handleClose={() => {setIsExportModalShown(false)}}/>
        </Modal>
      )}
      <header className='header'>
        <div className='header__buttonsWrapper'>
          <label className='header__button' htmlFor='import' tabIndex={0} role='button'>Імпорт</label>
          <input
            style={{display: 'none'}}
            type='file'
            id='import'
            accept='audio/*'
            onChange={(event) => {
              if (!event.target.files) {
                return;
              }
              const file = event.target.files[0];
              if (!file) {
                return;
              }
              if (file.size > 0) {
                wavesurfer?.loadBlob(file);
              } else {
                console.warn('File is empty — nothing to load.');
              }
            }}
          ></input>
          <button className='header__button' onClick={() => {setIsExportModalShown(true)}}>Експорт</button>
          <button className='header__button'>Ефекти</button>
          <button className='header__button'>Хмара</button>
        </div>
        <div className='header__buttonsWrapper'>
          <button className='header__button'>Обліковий запис</button>
          <button className='header__button'>Більше</button>
        </div>
      </header>
    </>
  );
}

export default Header;
