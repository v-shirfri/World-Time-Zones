const AboutPage = () => (
  <section className="page">
    <div className="page-header">
      <div>
        <h1>About</h1>
      </div>
    </div>

    <div className="details-card">
      <div>
        <h2>Data Source</h2>
        <p className="detail-value">time.now API</p>
      </div>
      <div>
        <h2>What this app does</h2>
        <p className="detail-value">
          Shows live local times for popular cities around the world using the
          time.now developer API.
        </p>
      </div>
    </div>
  </section>
)

export default AboutPage
