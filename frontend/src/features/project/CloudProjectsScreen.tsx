import { useEffect, useState } from 'react';
import type WaveSurfer from 'wavesurfer.js';
import {
  createCloudProject,
  getCloudDownloadUrl,
  getCloudUploadUrl,
  hasSession,
  listCloudProjects,
  removeCloudProject,
  type CloudProject,
} from '../../app/api';
import { serializeProject, createProjectSnapshot, parseProjectFile, decodeProjectAudio } from './projectFormat';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { hydrateProject, setCurrentBuffer } from '../../AudioEditor/audioEditorSlice';
import { audioBufferToWavBlob } from '../../AudioEditor/helpers/helpers';
import { base64ToBlob } from './editOperations';

interface CloudProjectsScreenProps {
  wavesurfer: WaveSurfer | null;
  handleClose: () => void;
  openAccount: () => void;
}

function CloudProjectsScreen({
  wavesurfer,
  handleClose,
  openAccount,
}: CloudProjectsScreenProps) {
  const [projects, setProjects] = useState<CloudProject[]>([]);
  const [projectName, setProjectName] = useState('My Claudio project');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const currentBuffer = useAppSelector((state) => state.audioEditor.currentBuffer);
  const source = useAppSelector((state) => state.audioEditor.source);
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  const dispatch = useAppDispatch();

  const loadProjects = async () => {
    if (!hasSession()) return;
    setError('');
    try {
      setProjects(await listCloudProjects());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не вдалося завантажити проєкти');
    }
  };

  useEffect(() => {
    if (!hasSession()) return;
    let active = true;
    listCloudProjects()
      .then((nextProjects) => {
        if (active) setProjects(nextProjects);
      })
      .catch((reason) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Не вдалося завантажити проєкти');
      });
    return () => {
      active = false;
    };
  }, []);

  const saveProject = async () => {
    if (!source || !currentBuffer || !wavesurfer) {
      setError('Імпортуйте або запишіть аудіо перед збереженням');
      return;
    }
    const index = projects.findIndex((project) => project.name === projectName);
    if (index !== -1) {
      setError('Проєкт з такою назвою вже існує');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const project = await createCloudProject(projectName, 'Claudio audio project');
      const snapshot = await createProjectSnapshot(
        projectName,
        source,
        editHistory.undoStack,
        editHistory.redoStack,
        wavesurfer.getCurrentTime(),
      );
      const { uploadUrl } = await getCloudUploadUrl(project.id, `${projectName}.claudio`);
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        body: serializeProject(snapshot),
        referrer: 'http://localhost:5173',
        headers: { 'Content-Type': 'application/vnd.claudio+json' },
      });
      if (!response.ok) throw new Error('Трапилася помилка при збереженні в хмару');
      await loadProjects();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не вдалося зберегти проєкт');
    } finally {
      setBusy(false);
    }
  };

  const loadProject = async (project: CloudProject) => {
    setBusy(true);
    setError('');
    try {
      const { downloadUrl } = await getCloudDownloadUrl(project.id);
      const response = await fetch(downloadUrl);
      if (!response.ok) throw new Error('Трапилась помилка при завантаженні з хмари');
      const snapshot = await parseProjectFile(await response.blob());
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
      setError(reason instanceof Error ? reason.message : 'Не вдалося завантажити проєкт');
    } finally {
      setBusy(false);
    }
  };

  const removeProject = async (projectId: string) => {
    setBusy(true);
    setError('');
    try {
      const response = await removeCloudProject(projectId);
      setProjects(projects.filter((project) => project.id !== response.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Не вдалося видалити проєкт');
    } finally {
      setBusy(false);
    }
  };

  if (!hasSession()) {
    return (
      <>
        <h2>Хмарні проєкти</h2>
        <p>Для роботи з хмарою потрібно увійти в обліковий запис.</p>
        <div className="modalButtonsContainer">
          <button type="button" onClick={openAccount}>Увійти</button>
          <button type="button" onClick={handleClose}>Закрити</button>
        </div>
      </>
    );
  }

  return (
    <>
      <h2>Хмарні проєкти</h2>
      {error && <p className="formError" role="alert">{error}</p>}
      <div className="modalContentContainer">
        <label>
          Назва проєкту
          <input value={projectName} onChange={(event) => setProjectName(event.target.value)} />
        </label>
        <button type="button" onClick={saveProject} disabled={busy || !projectName.trim()}>Зберегти поточний проєкт</button>
        <div className="cloudProjectsList">
          {projects.map((project) => (
            <div key={project.id}>
              <span>{project.name}</span>
              <button type="button" disabled={busy || !project.storageKey} onClick={() => loadProject(project)}>
                Завантажити
              </button>
              <button type="button" disabled={busy} onClick={() => removeProject(project.id)}>
                Видалити
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="modalButtonsContainer">
        <button type="button" onClick={handleClose}>Закрити</button>
      </div>
    </>
  );
}

export default CloudProjectsScreen;
