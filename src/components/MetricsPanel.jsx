function MetricsPanel({ stats }) {
  return (
    <aside className="metrics-panel">
      <h2>Usage Metrics</h2>
      <dl>
        <div>
          <dt>Prompt Tokens</dt>
          <dd>{stats.promptTokens}</dd>
        </div>
        <div>
          <dt>Completion Tokens</dt>
          <dd>{stats.completionTokens}</dd>
        </div>
        <div>
          <dt>Total Tokens</dt>
          <dd>{stats.totalTokens}</dd>
        </div>
        <div>
          <dt>Model</dt>
          <dd>{stats.model || 'Pending first answer'}</dd>
        </div>
      </dl>
    </aside>
  )
}

export default MetricsPanel
