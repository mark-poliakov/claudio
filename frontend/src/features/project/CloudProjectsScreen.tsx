import { useEffect, useState } from 'react';
import type WaveSurfer from 'wavesurfer.js';
import {
  createCloudProject,
  getCloudDownloadUrl,
  getCloudUploadUrl,
  hasSession,
  listCloudProjects,
  type CloudProject,
} from '../../app/api';
import { serializeProject, createProjectSnapshot, parseProjectFile, decodeProjectAudio } from './projectFormat';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { hydrateProject, setCurrentBuffer } from '../../AudioEditor/audioEditorSlice';
import { audioBufferToWavBlob } from '../../AudioEditor/helpers/helpers';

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
  const editHistory = useAppSelector((state) => state.audioEditor.editHistory);
  const dispatch = useAppDispatch();

  const loadProjects = async () => {
    if (!hasSession()) return;
    setError('');
    try {
      setProjects(await listCloudProjects());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load projects');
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
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load projects');
      });
    return () => {
      active = false;
    };
  }, []);

  const saveProject = async () => {
    if (!currentBuffer || !wavesurfer) {
      setError('Load or record audio before saving');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const project = await createCloudProject(projectName, 'Claudio audio project');
      const snapshot = await createProjectSnapshot(
        projectName,
        currentBuffer,
        editHistory.undoStack,
        editHistory.redoStack,
        wavesurfer.getCurrentTime(),
      );
      const { uploadUrl } = await getCloudUploadUrl(project.id, `${projectName}.claudio`);
      const response = await fetch(uploadUrl, {
        method: 'PUT',
        body: serializeProject(snapshot),
        headers: { 'Content-Type': 'application/vnd.claudio+json' },
      });
      if (!response.ok) throw new Error('Cloud upload failed');
      await loadProjects();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save project');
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
      if (!response.ok) throw new Error('Cloud download failed');
      const snapshot = await parseProjectFile(await response.blob());
      const audio = await decodeProjectAudio(snapshot);
      dispatch(hydrateProject(audio));
      dispatch(setCurrentBuffer(audio.current));
      await wavesurfer?.loadBlob(audioBufferToWavBlob(audio.current));
      if (snapshot.editor?.currentTime) {
        wavesurfer?.setTime(snapshot.editor.currentTime);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not load project');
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
          </div>
        ))}
      </div>
      {error && <p className="formError" role="alert">{error}</p>}
      <div className="modalButtonsContainer">
        <button type="button" onClick={handleClose}>Закрити</button>
      </div>
    </>
  );
}

export default CloudProjectsScreen;
