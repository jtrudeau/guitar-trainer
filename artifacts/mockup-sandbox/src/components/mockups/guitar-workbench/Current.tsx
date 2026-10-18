export function Current() {
  return (
    <main
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        background: '#13110f',
      }}
    >
      <iframe
        title="Current Guitar Mastery Studio"
        src="/__mockup/guitar-trainer-current/index.html"
        style={{ display: 'block', width: '100%', height: '100%', border: 0 }}
      />
    </main>
  );
}
