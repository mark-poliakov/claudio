import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Provider } from 'react-redux'
import { store } from './app/store.ts'
import RegionsPlugin from 'wavesurfer.js/dist/plugins/regions.js'
import RecordPlugin from 'wavesurfer.js/dist/plugins/record.js'
import ZoomPlugin from 'wavesurfer.js/dist/plugins/zoom.js'

export const regions = RegionsPlugin.create();
export const record = RecordPlugin.create({
  mediaRecorderTimeslice: 1000,
});
export const zoom = ZoomPlugin.create({
  exponentialZooming: true,
  iterations: 20,
  maxZoom: 1000,
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
)
