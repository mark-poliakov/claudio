import { useState } from "react";
import type WaveSurfer from "wavesurfer.js";
import Modal from "./Modal";
import ExportScreen from "../AudioEditor/screens/ExportScreen";
import EffectsScreen from "../AudioEditor/screens/EffectsScreen";
import AccountScreen from "../features/account/AccountScreen";
import CloudProjectsScreen from "../features/project/CloudProjectsScreen";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { hydrateProject, setAudioSource, setCurrentBuffer } from "../AudioEditor/audioEditorSlice";
import { createAudioSource, createProjectSnapshot, decodeProjectAudio, MAX_AUDIO_FILE_SIZE, parseProjectFile, serializeProject } from "../features/project/projectFormat";
import { audioBufferToWavBlob } from "../AudioEditor/helpers/helpers";
import { base64ToBlob } from "../features/project/editOperations";

interface HeaderProps {
  wavesurfer: WaveSurfer | null,
}

function Header({ wavesurfer }: HeaderProps) {
  const [isExportModalShown, setIsExportModalShown] = useState(false);
  const [isEffectsModalShown, setIsEffectsModalShown] = useState(false);
  const [isAccountModalShown, setIsAccountModalShown] = useState(false);
  const [isCloudModalShown, setIsCloudModalShown] = useState(false);
  const [isImportModalShown, setIsImportModalShown] = useState(false);
  const [isSaveProjectModalShown, setIsSaveProjectModalShown] = useState(false);
  const [isLoadProjectModalShown, setIsLoadProjectModalShown] = useState(false);
  const [isMoreModalShown, setIsMoreModalShown] = useState(false);
  const [notice, setNotice] = useState('');
  const dispatch = useAppDispatch();
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  const source = useAppSelector((state) => state.audioEditor.source);

  const handleImport = async (file: File) => {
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
    const audioSource = await createAudioSource(file);
    dispatch(setAudioSource(audioSource));
    await wavesurfer?.loadBlob(file);
  };

  const handleSaveProject = async () => {
    setNotice('');
    if (!source || !currentBuffer || !wavesurfer) {
      setNotice('Немає аудіо для збереження');
      return;
    }
    try {
      const snapshot = await createProjectSnapshot(
        'Untitled Claudio project',
        source,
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
      await wavesurfer?.loadBlob(
        snapshot.edits.length === 0
          ? base64ToBlob(snapshot.source)
          : audioBufferToWavBlob(audio.current),
      );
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
      {isImportModalShown && (
        <Modal handleClose={() => setIsImportModalShown(false)}>
          <>
            <h2>Імпорт аудіо</h2>
            <p>Підтримуються WAV, MP3, OGG, M4A, AAC і FLAC. Максимальний розмір файлу — 50 МБ.</p>
            <input
              style={{display: 'none'}}
              type='file'
              id='importFromModal'
              accept='audio/*,.wav,.mp3,.ogg,.m4a,.aac,.flac'
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleImport(file);
                event.target.value = '';
                setIsImportModalShown(false);
              }}
            />
            <div className='modalButtonsContainer'>
              <button type='button' onClick={() => document.getElementById('importFromModal')?.click()}>Вибрати аудіофайл</button>
              <button type='button' onClick={() => setIsImportModalShown(false)}>Закрити</button>
            </div>
          </>
        </Modal>
      )}
      {isSaveProjectModalShown && (
        <Modal handleClose={() => setIsSaveProjectModalShown(false)}>
          <>
            <h2>Завантажити проєкт</h2>
            <p>На комп’ютер буде завантажено файл <strong>".claudio"</strong>. Він містить оригінальне аудіо та послідовність змін, тому проєкт можна пізніше продовжити редагувати.</p>
            <div className='modalButtonsContainer'>
              <button type='button' onClick={() => {
                void handleSaveProject();
                setIsSaveProjectModalShown(false);
              }}>Завантажити .claudio</button>
              <button type='button' onClick={() => setIsSaveProjectModalShown(false)}>Скасувати</button>
            </div>
          </>
        </Modal>
      )}
      {isLoadProjectModalShown && (
        <Modal handleClose={() => setIsLoadProjectModalShown(false)}>
          <>
            <h2>Відкрити проєкт</h2>
            <p>Необхідно вибрати раніше збережений файл <strong>".claudio"</strong>. Оригінал і всі редагування будуть відновлені.</p>
            <input
              style={{display: 'none'}}
              type='file'
              id='loadProjectFromModal'
              accept='.claudio,application/json,application/vnd.claudio+json'
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleLoadProject(file);
                event.target.value = '';
                setIsLoadProjectModalShown(false);
              }}
            />
            <div className='modalButtonsContainer'>
              <button type='button' onClick={() => document.getElementById('loadProjectFromModal')?.click()}>Вибрати файл ".claudio"</button>
              <button type='button' onClick={() => setIsLoadProjectModalShown(false)}>Скасувати</button>
            </div>
          </>
        </Modal>
      )}
      {isMoreModalShown && (
        <Modal handleClose={() => setIsMoreModalShown(false)}>
          <>
            <h2>Про Claudio</h2>
            <p><strong>Claudio</strong> - вебзастосунок для створення та редагування аудіофайлів. Імпортуйте або запишіть аудіо, переміщуйте позначку відтворення, вирізайте фрагменти, вставляйте тишу та застосовуйте ефекти.</p>
            <p>Зміни не руйнують оригінал: їх можна скасувати або повторити. Експортуйте готовий результат у WAV або MP3, збережіть файл ".claudio" на комп’ютері або увійдіть в обліковий запис для роботи з хмарою.</p>
            <div className='modalButtonsContainer'>
              <button type='button' onClick={() => setIsMoreModalShown(false)}>Зрозуміло</button>
            </div>
          </>
        </Modal>
      )}
      <header className='header'>
        <div className='header__buttonsWrapper'>
          <button className='header__button' onClick={() => setIsImportModalShown(true)}>Імпорт</button>
          <button className='header__button' onClick={() => {setIsExportModalShown(true)}}>Експорт</button>
          <button className='header__button' onClick={() => {setIsEffectsModalShown(true)}}>Ефекти</button>
          <button className='header__button' onClick={() => setIsCloudModalShown(true)}>Хмара</button>
          <button className='header__button' onClick={() => setIsSaveProjectModalShown(true)}>Завантажити проєкт</button>
          <button className='header__button' onClick={() => setIsLoadProjectModalShown(true)}>Відкрити проєкт</button>
        </div>
        <div className='header__buttonsWrapper'>
          <button className='header__button' onClick={() => setIsAccountModalShown(true)}>Обліковий запис</button>
          <button className='header__button' onClick={() => setIsMoreModalShown(true)}>Більше</button>
        </div>
      </header>
      {notice && <div className="headerNotice" role="alert">{notice}</div>}
    </>
  );
}

export default Header;
