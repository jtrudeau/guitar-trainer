export function WorkbenchRedesign() {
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
        title="Guitar Mastery Studio Workbench Redesign"
        src="/__mockup/guitar-trainer-redesign/index.html"
        style={{ display: 'block', width: '100%', height: '100%', border: 0 }}
      />
    </main>
  );
}
