const tourSteps = [
  ['Find a tool', 'Choose a tool from the sidebar or use Find a tool to search by action or file type.'],
  ['Add your files', 'Drop files into the workspace or choose them from your device. The scanner also opens your camera.'],
  ['Review and process', 'Check the file order, select pages, or adjust the tool options. Then select the main action to process the document on your device.'],
  ['Save or share', 'Enter a filename, then download or share the result. Continue with this PDF carries it into another tool.'],
];

export function renderHelp() {
  const modifier = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
  return `
    <dialog id="tour-dialog" aria-labelledby="tour-title">
      <h2 id="tour-title">Quick tour</h2>
      <p id="tour-counter"></p>
      <h3 id="tour-step" tabindex="-1"></h3>
      <p id="tour-copy"></p>
      <div class="dialog-actions">
        <form method="dialog"><button class="outline" autofocus>Close tour</button></form>
        <button class="outline" type="button" id="tour-prev">Back</button>
        <button class="primary" type="button" id="tour-next">Next</button>
      </div>
    </dialog>
    <dialog id="shortcuts-dialog" aria-labelledby="shortcuts-title">
      <h2 id="shortcuts-title">Keyboard shortcuts</h2>
      <dl class="shortcut-list">
        <dt><kbd>${modifier}+K</kbd></dt><dd>Find a tool</dd>
        <dt><kbd>${modifier}+/</kbd></dt><dd>Open this guide</dd>
        <dt><kbd>Tab</kbd></dt><dd>Move between controls</dd>
        <dt><kbd>Enter</kbd> or <kbd>Space</kbd></dt><dd>Activate the focused button</dd>
        <dt><kbd>Arrow keys</kbd></dt><dd>Adjust the focused corner in the scan editor</dd>
        <dt><kbd>Esc</kbd></dt><dd>Close a dialog</dd>
      </dl>
      <div class="dialog-actions">
        <form method="dialog"><button class="outline" autofocus>Done</button></form>
      </div>
    </dialog>
  `;
}

export function bindHelp(getElement) {
  const tour = getElement('tour-dialog');
  const shortcuts = getElement('shortcuts-dialog');
  const tourStep = getElement('tour-step');
  const previous = getElement('tour-prev');
  const next = getElement('tour-next');
  let position = 0;
  const dialogOpen = () => document.querySelector('dialog[open]');

  function showStep(focus = false) {
    const [title, copy] = tourSteps[position];
    tourStep.textContent = title;
    getElement('tour-copy').textContent = copy;
    getElement('tour-counter').textContent = `Step ${position + 1} of ${tourSteps.length}`;
    previous.disabled = position === 0;
    next.textContent = position === tourSteps.length - 1 ? 'Done' : 'Next';
    if (focus) tourStep.focus();
  }

  getElement('open-tour').onclick = () => {
    if (dialogOpen()) return;
    position = 0;
    showStep();
    tour.showModal();
  };
  previous.onclick = () => {
    position--;
    showStep(true);
  };
  next.onclick = () => {
    if (position === tourSteps.length - 1) tour.close();
    else {
      position++;
      showStep(true);
    }
  };
  getElement('open-shortcuts').onclick = () => {
    if (!dialogOpen()) shortcuts.showModal();
  };
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey || event.key !== '/'
      || !(event.metaKey || event.ctrlKey) || dialogOpen()) return;
    event.preventDefault();
    shortcuts.showModal();
  });
}
