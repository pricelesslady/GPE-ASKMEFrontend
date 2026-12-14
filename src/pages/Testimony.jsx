
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  LockKeyhole,
  MessageSquareText
} from "lucide-react";
import api from "../services/api";

const Testimony = () => {
  const [content, setContent] = useState("");
  const [permissionToShare, setPermissionToShare] = useState(false);
  const [testimonies, setTestimonies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMyTestimonies = useCallback(async () => {
    try {
      const response = await api.get("/testimonies/my-testimonies");
      setTestimonies(response.data.testimonies || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to retrieve your previous testimonies."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyTestimonies();
  }, [fetchMyTestimonies]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!content.trim()) {
      setError("Please write your testimony before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/testimonies", {
        content: content.trim(),
        permissionToShare
      });

      const newTestimony = response.data.testimony;

      setTestimonies((previous) => [
        newTestimony,
        ...previous
      ]);

      setContent("");
      setPermissionToShare(false);

      setSuccess("Your testimony has been submitted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your testimony. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  return (
    <section className="testimony-page">
      <div className="section-heading">
        <p className="section-eyebrow">SHARE YOUR STORY</p>
        <h1>Testimony</h1>
        <p>
          Every testimony tells a story of God's goodness.
          We'd love to hear yours.
        </p>
      </div>

      <div className="privacy-notice">
        <LockKeyhole size={19} strokeWidth={1.8} />
        <div>
          <strong>Your testimony matters.</strong>
          <p>
            Your submission will be received privately by the GPE
            administration. It will not be shared publicly without
            your permission and administrative review.
          </p>
        </div>
      </div>

      <form className="testimony-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="testimony">Your testimony</label>

          <textarea
            id="testimony"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your testimony here..."
            rows={10}
            maxLength={10000}
            required
          />

          <div className="character-count">
            {content.length.toLocaleString()} / 10,000 characters
          </div>
        </div>

        <div className="consent-section">
          <h3>Permission to share</h3>
          <p>
            Would you be comfortable with GPE reading your testimony
            during the December Hangout?
          </p>

          <label className="consent-option">
            <input
              type="checkbox"
              checked={permissionToShare}
              onChange={(e) =>
                setPermissionToShare(e.target.checked)
              }
            />
            <span>
              Yes, I give GPE permission to read my testimony publicly
              during the hangout.
            </span>
          </label>

          <p className="consent-note">
            If you leave this unchecked, your testimony will remain
            private. You can still submit it. All testimonies are
            subject to administrative review.
          </p>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <div className="submission-success" role="status">
            <CheckCircle2 size={24} />
            <div>
              <strong>Submission received</strong>
              <p>{success}</p>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="form-submit-button"
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Submit testimony"}
        </button>
      </form>

      <div className="testimony-history">
        <div className="history-heading">
          <div>
            <p className="section-eyebrow">YOUR ACTIVITY</p>
            <h2>My submissions</h2>
          </div>

          <span className="submission-count">
            {testimonies.length}{" "}
            {testimonies.length === 1 ? "submission" : "submissions"}
          </span>
        </div>

        {loading ? (
          <p className="history-message">
            Loading your submissions...
          </p>
        ) : testimonies.length === 0 ? (
          <div className="history-empty">
            <MessageSquareText size={26} />
            <h3>No testimonies yet</h3>
            <p>
              Your submitted testimonies will appear here.
            </p>
          </div>
        ) : (
          <div className="testimony-history-list">
            {testimonies.map((testimony) => (
              <article
                className="testimony-history-card"
                key={testimony._id || testimony.id}
              >
                <div className="history-card-top">
                  <span className="history-date">
                    <Clock3 size={15} />
                    {formatDate(testimony.createdAt)}
                  </span>

                  <span className="history-status">
                    {testimony.status === "reviewed"
                      ? "Reviewed"
                      : "Submitted"}
                  </span>
                </div>

                <p className="history-content">
                  {testimony.content}
                </p>

                <p className="history-permission">
                  Public sharing:{" "}
                  <strong>
                    {testimony.permissionToShare
                      ? "Permission granted"
                      : "Private"}
                  </strong>
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Testimony;
