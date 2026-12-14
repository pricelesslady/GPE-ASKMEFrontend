
import { Link } from "react-router-dom";

const LandingPage = () => {
  return (
    <main className="landing-page">
      <section className="landing-content">
        <p className="landing-eyebrow">
          GLORIOUS PRICELESS ENTERTAINMENT
        </p>

        <h1>We have something to ask you.</h1>

        <p className="landing-description">
          Glorious Priceless Entertainment has something to ask you.
        </p>

        <Link to="/register" className="primary-button">
          Get started
        </Link>

        <p className="landing-login">
          Already have an account?{" "}
          <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
};

export default LandingPage;
