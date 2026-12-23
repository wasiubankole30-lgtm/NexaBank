import { Link } from "react-router-dom";
import "./landing.css";

const stats = [
  ["\u20a6500,000", "Simulated starting balance"],
  ["10 digits", "Your own account number"],
  ["\u20a6100", "Smallest top-up"],
];
const features = [
  ["Send money", "Transfer to any NexaBank account."],
  ["Withdraw", "Take money from your balance."],
  ["Fund account", "Top up with simulated money."],
  ["Track history", "See the details of every transaction."],
];
const steps = [
  ["Register", "Sign up with your name, email and password."],
  ["Get your number", "Receive a unique 10-digit account number."],
  ["Send safely", "Check the recipient's name before you send."],
];
const tips = [
  ["Guard your secrets", "Never share your password, PIN or OTP."],
  ["Pause on urgency", "Question urgent requests for money."],
  ["Log out", "Always log out on shared computers."],
];

const Cards = ({ items }) => (
  <div className="lp-grid">
    {items.map(([title, text]) => (
      <div className="lp-feature lift" key={title}>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    ))}
  </div>
);

export default function Landing() {
  return (
    <div className="lp">
      <section className="lp-hero">
        <div className="lp-hero-inner">
          <div className="lp-text">
            <span className="lp-pill rise">Educational banking simulation</span>
            <h1 className="rise d1">Money that moves <span>when you do.</span></h1>
            <p className="rise d2">Open an account, send money and learn smart banking.</p>
            <div className="lp-actions rise d3">
              <Link to="/register" className="btn btn-primary btn-lg">Open account</Link>
              <Link to="/login" className="btn btn-outline-primary btn-lg">Log in</Link>
            </div>
          </div>
          <div className="lp-visual">
            <div className="lp-card float">
              <div>Available balance (sample)</div>
              <div className="lp-balance">&#8358;500,000.00</div>
              <div className="lp-row row-in r1"><span>Opening balance</span><strong>+&#8358;500,000</strong></div>
              <div className="lp-row row-in r2"><span>Transfer sent</span><strong>-&#8358;5,000</strong></div>
            </div>
            <div className="lp-toast float2">
              <span className="live-dot" />
              <span>Transfer successful (sample)</span>
            </div>
          </div>
        </div>
      </section>

      <div className="lp-stats">
        {stats.map(([value, label]) => (
          <div className="lp-stat lift" key={label}><strong>{value}</strong><span>{label}</span></div>
        ))}
      </div>

      <section className="lp-section">
        <div className="lp-head"><h2>What NexaBank does</h2></div>
        <Cards items={features} />
      </section>

      <section className="lp-steps-wrap">
        <h2>How it works</h2>
        <div className="lp-steps">
          {steps.map(([title, text], i) => (
            <div className="lp-step" key={title}>
              <div className="lp-num">{i + 1}</div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="lp-section pt-5">
        <div className="lp-head"><h2>Bank smart</h2></div>
        <Cards items={tips} />
      </section>

      <section className="lp-cta">
        <h2>Ready to start?</h2>
        <p>Create your account in a few minutes.</p>
        <Link to="/register" className="btn btn-light btn-lg">Create account</Link>
      </section>

      <footer className="lp-foot">NexaBank is a student project. No real money is involved.</footer>
    </div>
  );
}
