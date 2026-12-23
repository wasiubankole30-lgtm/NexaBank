export default function AuthLayout({ title, children }) {
  return (
    <div className="auth-wrap">
      <div className="auth-box">
        <aside className="auth-side">
          <h1>Banking that keeps up with you</h1>
          <p>Send, withdraw and track your money.</p>
          <div className="sample-card">
            <small>NexaBank account</small>
            <div className="sample-number">**** **** 2026</div>
            <small className="teal">Educational simulation</small>
          </div>
        </aside>
        <main className="auth-form">
          <h2>{title}</h2>
          {children}
        </main>
      </div>
    </div>
  );
}
