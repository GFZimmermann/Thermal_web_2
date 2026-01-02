
import { ThermalViewer } from './thermalViewer.js';

const viewer = new ThermalViewer("plot","stats");

dataFile.onchange = e => viewer.loadCSV(e.target.files[0]);
toggleMap.onclick = () => viewer.toggleMap();
cycleColors.onclick = () => viewer.cycleColors();
toggleROI.onclick = () => viewer.toggleROIs();
exportJSON.onclick = () => viewer.exportJSON();
exportCSV.onclick = () => viewer.exportCSV();

[a1,a2,hys].forEach(el =>
  el.onchange = () =>
    viewer.setAlarms(Number(a1.value),Number(a2.value),Number(hys.value))
);
