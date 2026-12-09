import Header from '../components/Header';

export default function Garden() {
  return (
    <>
      <Header />
      <main
        className="page"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          minHeight: 'calc(100vh - 75px)',
          gap: 12,
        }}
      >
        <span className="chip">Coming soon</span>
        <h1 className="serif" style={{ fontSize: 40 }}>My garden</h1>
        <p style={{ color: 'var(--muted)', maxWidth: 420 }}>
          A place to grow a plant for every task you finish. We’re still planting the seeds — check back soon.
        </p>
      </main>
    </>
  );
}
