import BpmnModeler from 'bpmn-js/lib/Modeler';
import BpmnViewer from 'bpmn-js/lib/NavigatedViewer';

const EMPTY_DIAGRAM = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
                  id="Definitions_1" targetNamespace="http://bpmn.io/schema/bpmn">
  <bpmn:process id="Process_1" isExecutable="false" />
  <bpmndi:BPMNDiagram id="BPMNDiagram_1">
    <bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="Process_1" />
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`;

let currentFilePath = null;

async function main() {
  const { mode, initialFile } = await window.bpmnApi.getInit();

  // Pick the right bpmn-js class
  const isEdit = mode === 'edit';
  const instance = isEdit
    ? new BpmnModeler({ container: '#canvas' })
    : new BpmnViewer({ container: '#canvas' });

  // Adapt toolbar visibility
  const btnSave = document.getElementById('btn-save');
  const btnNew = document.getElementById('btn-new');

  if (!isEdit) {
    // View mode: hide editing controls
    if (btnSave) btnSave.style.display = 'none';
    if (btnNew) btnNew.style.display = 'none';
  }

  // Update window title hint
  document.title = isEdit ? 'BPMN Editor' : 'BPMN Viewer';

  async function loadDiagram(xml) {
    try {
      await instance.importXML(xml);
      instance.get('canvas').zoom('fit-viewport');
    } catch (err) {
      console.error('Failed to load diagram', err);
    }
  }

  // Load initial file or blank diagram
  if (initialFile) {
    currentFilePath = initialFile.filePath;
    await loadDiagram(initialFile.content);
  } else {
    await loadDiagram(EMPTY_DIAGRAM);
  }

  // --- Button handlers ---

  if (btnNew) {
    btnNew.addEventListener('click', () => {
      currentFilePath = null;
      loadDiagram(EMPTY_DIAGRAM);
    });
  }

  document.getElementById('btn-open').addEventListener('click', async () => {
    const result = await window.bpmnApi.openFile();
    if (!result) return;
    currentFilePath = result.filePath;
    loadDiagram(result.content);
  });

  if (btnSave && isEdit) {
    btnSave.addEventListener('click', async () => {
      const { xml } = await instance.saveXML({ format: true });
      const saved = await window.bpmnApi.saveFile({ filePath: currentFilePath, xml });
      if (saved) currentFilePath = saved;
    });
  }
}

main();
