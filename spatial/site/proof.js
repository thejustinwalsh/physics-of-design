const width = document.querySelector('#frame');
const nameField = document.querySelector('#species');
const frames = Array.from(document.querySelectorAll('iframe'));
function resize(frame) {
  const doc = frame.contentDocument;
  const title = doc?.querySelector('h1');
  if (!title) return;
  const size = Number(width.value);
  const scale = Math.min(
    1,
    parseFloat(getComputedStyle(frame.parentElement).width) / size,
  );
  // Match the reserved viewport, expanding for stacks and longer titles.
  const height = Math.max(
    Number(frame.height),
    doc.querySelector('#root').offsetHeight,
  );
  frame.style.height = height + 'px';
  frame.style.transform = 'scale(' + scale + ')';
  frame.parentElement.style.height = height * scale + 'px';
  const art = doc.querySelector('[data-art]').getBoundingClientRect();
  const info = doc.querySelector('[data-info]').getBoundingClientRect();
  const mode = info.x >= art.right ? 'Split' : 'Stack';
  const style = frame.contentWindow.getComputedStyle(title);
  const lines = Math.round(
    title.getBoundingClientRect().height / parseFloat(style.lineHeight),
  );
  frame.parentElement.nextElementSibling.textContent =
    mode +
    ' · ' +
    style.fontSize +
    ' · ' +
    lines +
    (lines === 1 ? ' line · ' : ' lines · ') +
    Math.round(scale * 100) +
    '% view';
}
function update() {
  document.querySelector('#frame-out').textContent = width.value + ' px';
  for (const frame of frames) {
    frame.style.width = width.value + 'px';
    frame.contentWindow.showSpecimen?.(nameField.value.trim() || 'Aster');
    requestAnimationFrame(() => resize(frame));
  }
}
for (const frame of frames) {
  const connect = () => {
    const doc = frame.contentDocument;
    if (!frame.contentWindow.showSpecimen) return;
    const observer = new ResizeObserver(() => resize(frame));
    observer.observe(doc.querySelector('#root'));
    observer.observe(frame.parentElement);
    const mutation = new MutationObserver(() => resize(frame));
    mutation.observe(doc.querySelector('#root'), {
      subtree: true,
      attributes: true,
      childList: true,
      characterData: true,
    });
    window.addEventListener('pagehide', (e) => {
      if (!e.persisted) {
        observer.disconnect();
        mutation.disconnect();
      }
    });
    update();
  };
  frame.onload = connect;
  if (frame.contentDocument?.readyState === 'complete') connect();
}
width.oninput = nameField.oninput = update;
for (const button of document.querySelectorAll('[data-w]'))
  button.onclick = () => {
    width.value = button.dataset.w;
    update();
  };
update();
