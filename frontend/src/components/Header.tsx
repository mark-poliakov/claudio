import { useState } from "react";
import type WaveSurfer from "wavesurfer.js";
import Modal from "./Modal";
import ExportScreen from "../AudioEditor/screens/ExportScreen";
import EffectsScreen from "../AudioEditor/screens/EffectsScreen";
import AccountScreen from "../features/account/AccountScreen";
import CloudProjectsScreen from "../features/project/CloudProjectsScreen";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { hydrateProject, setCurrentBuffer } from "../AudioEditor/audioEditorSlice";
import { createProjectSnapshot, decodeProjectAudio, MAX_AUDIO_FILE_SIZE, parseProjectFile, serializeProject } from "../features/project/projectFormat";
import { audioBufferToWavBlob } from "../AudioEditor/helpers/helpers";

interface HeaderProps {
  wavesurfer: WaveSurfer | null,
}

function Header({ wavesurfer }: HeaderProps) {
  const [isExportModalShown, setIsExportModalShown] = useState(false);
  const [isEffectsModalShown, setIsEffectsModalShown] = useState(false);
  const [isAccountModalShown, setIsAccountModalShown] = useState(false);
  const [isCloudModalShown, setIsCloudModalShown] = useState(false);
  const [notice, setNotice] = useState('');
  const dispatch = useAppDispatch();
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);

  const handleImport = (file: File) => {
    setNotice('');
    if (file.size === 0) {
      setNotice('Файл порожній');
      return;
    }
    if (file.size > MAX_AUDIO_FILE_SIZE) {
      setNotice('Файл перевищує максимальний розмір 50 МБ');
      return;
    }
    const supportedExtension = /\.(wav|mp3|ogg|m4a|aac|flac)$/i.test(file.name);
    if (!file.type.startsWith('audio/') && !supportedExtension) {
      setNotice('Підтримуються лише аудіофайли');
      return;
    }
    wavesurfer?.loadBlob(file);
  };

  const handleSaveProject = async () => {
    setNotice('');
    if (!currentBuffer || !wavesurfer) {
      setNotice('Немає аудіо для збереження');
      return;
    }
    try {
      const snapshot = await createProjectSnapshot(
        'Untitled Claudio project',
        currentBuffer,
        editHistory.undoStack,
        editHistory.redoStack,
        wavesurfer.getCurrentTime(),
      );
      const url = URL.createObjectURL(serializeProject(snapshot));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'claudio-project.claudio';
      link.click();
      URL.revokeObjectURL(url);
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : 'Не вдалося зберегти проєкт');
    }
  };

  const handleLoadProject = async (file: File) => {
    setNotice('');
    try {
      const snapshot = await parseProjectFile(file);
      const audio = await decodeProjectAudio(snapshot);
      dispatch(hydrateProject(audio));
      dispatch(setCurrentBuffer(audio.current));
      await wavesurfer?.loadBlob(audioBufferToWavBlob(audio.current));
      if (snapshot.editor?.currentTime) {
        wavesurfer?.setTime(snapshot.editor.currentTime);
      }
    } catch (reason) {
      setNotice(reason instanceof Error ? reason.message : 'Не вдалося завантажити проєкт');
    }
  };

  return (
    <>
      {isExportModalShown && (
        <Modal handleClose={() => {setIsExportModalShown(false)}}>
          <ExportScreen handleClose={() => {setIsExportModalShown(false)}}/>
        </Modal>
      )}
      {isEffectsModalShown && (
        <Modal handleClose={() => {setIsEffectsModalShown(false)}}>
          <EffectsScreen wavesurfer={wavesurfer} handleCloseModal={() => {setIsEffectsModalShown(false)}} />
        </Modal>
      )}
      {isAccountModalShown && (
        <Modal handleClose={() => setIsAccountModalShown(false)}>
          <AccountScreen handleClose={() => setIsAccountModalShown(false)} />
        </Modal>
      )}
      {isCloudModalShown && (
        <Modal handleClose={() => setIsCloudModalShown(false)}>
          <CloudProjectsScreen
            wavesurfer={wavesurfer}
            handleClose={() => setIsCloudModalShown(false)}
            openAccount={() => {
              setIsCloudModalShown(false);
              setIsAccountModalShown(true);
            }}
          />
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
              const file = event.target.files?.[0];
              if (file) handleImport(file);
              event.target.value = '';
            }}
          ></input>
          <button className='header__button' onClick={() => {setIsExportModalShown(true)}}>Експорт</button>
          <button className='header__button' onClick={() => {setIsEffectsModalShown(true)}}>Ефекти</button>
          <button className='header__button' onClick={() => setIsCloudModalShown(true)}>Хмара</button>
          <button className='header__button' onClick={handleSaveProject}>Зберегти проєкт</button>
          <label className='header__button' htmlFor='loadProject' tabIndex={0} role='button'>Завантажити проєкт</label>
          <input
            style={{display: 'none'}}
            type='file'
            id='loadProject'
            accept='.claudio,application/json,application/vnd.claudio+json'
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void handleLoadProject(file);
              event.target.value = '';
            }}
          />
        </div>
        <div className='header__buttonsWrapper'>
          <button className='header__button' onClick={() => setIsAccountModalShown(true)}>Обліковий запис</button>
          <button className='header__button'>Більше</button>
        </div>
      </header>
      {notice && <div className="headerNotice" role="alert">{notice}</div>}
    </>
  );
}

export default Header;
