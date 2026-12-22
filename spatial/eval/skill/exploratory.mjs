// Added after reading two submissions. Keep separate from the original tasks.
export function extraDevice() {
  const receipts = ['phone', 'tablet', 'desktop', 'watch'].map((id) => ({
    id,
    revision: 'r',
    checks: { fits: id !== 'watch', contrast: true },
  }));
  const session = Candidate.makeSession(() => 'rose');
  try {
    const { pass } = session({
      width: 480,
      revision: 'r',
      seed: 'rose',
      receipts,
    });
    return { pass };
  } catch (e) {
    return { error: String(e) };
  }
}
