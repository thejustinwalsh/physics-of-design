document.addEventListener('click', async (event) => {
  const button = event.target.closest('.folio button');
  if (!button) return;
  const code = button.closest('.folio').querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = 'Copied ✓';
    setTimeout(() => {
      button.textContent = 'Copy code';
    }, 1900);
  } catch {
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.selectAllChildren(code);
  }
});
