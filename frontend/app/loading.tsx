export default function Loading() {
  return (
    <main className="page-loading" aria-busy="true" aria-label="Loading notebook page">
      <span className="sr-only">Loading notebook page…</span>
      <div className="loading-nav" aria-hidden="true">
        <i className="loading-mark" />
        <div>{Array.from({ length: 5 }, (_, index) => <i key={index} />)}</div>
      </div>
      <section className="loading-page-body" aria-hidden="true">
        <i className="loading-kicker" />
        <i className="loading-heading" />
        <div className="loading-card-grid">
          <i /><i /><i />
        </div>
      </section>
    </main>
  )
}
