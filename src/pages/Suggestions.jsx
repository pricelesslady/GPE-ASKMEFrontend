
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Lightbulb,
  Send
} from "lucide-react";
import api from "../services/api";

const Suggestions = () => {
  const [content, setContent] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMySuggestions = useCallback(async () => {
    try {
      const response = await api.get("/suggestions/my-suggestions");
      setSuggestions(response.data.suggestions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to retrieve your suggestions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMySuggestions();
  }, [fetchMySuggestions]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!content.trim()) {
      setError("Please write your suggestion before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post("/suggestions", {
        content: content.trim()
      });

      const newSuggestion = response.data.suggestion;

      setSuggestions((previous) => [
        newSuggestion,
        ...previous
      ]);

      setContent("");
      setSuccess("Your suggestion has been submitted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit your suggestion. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  return (
    <section className="suggestions-page">
      <div className="section-heading">
        <p className="section-eyebrow">YOUR IDEAS MATTER</p>
        <h1>Suggestions</h1>
        <p>
          Have an idea that could make the GPE December Hangout
          more memorable? We'd love to hear it.
        </p>
      </div>

      <div className="suggestion-notice">
        <Lightbulb size={21} />
        <div>
          <strong>Help us make it memorable.</strong>
          <p>
            Share your ideas for games, activities, conversations,
            and other things you'd love to experience at the hangout.
            Your suggestions are received privately by the GPE team.
          </p>
        </div>
      </div>

      <form className="suggestion-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="suggestion">Your suggestion</label>

          <textarea
            id="suggestion"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tell us what you have in mind..."
            rows={7}
            maxLength={3000}
            required
          />

          <div className="character-count">
            {content.length.toLocaleString()} / 3,000 characters
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <div className="submission-success" role="status">
            <CheckCircle2 size={23} />
            <div>
              <strong>Suggestion received</strong>
              <p>{success}</p>
            </div>
          </div>
        )}

        <button
          type="submit"
          className="form-submit-button"
          disabled={submitting}
        >
          <Send size={16} />
          {submitting ? "Submitting..." : "Submit suggestion"}
        </button>
      </form>

      <div className="suggestion-history">
        <div className="history-heading">
          <div>
            <p className="section-eyebrow">YOUR ACTIVITY</p>
            <h2>My suggestions</h2>
          </div>

          <span className="submission-count">
            {suggestions.length}{" "}
            {suggestions.length === 1 ? "suggestion" : "suggestions"}
          </span>
        </div>

        {loading ? (
          <p className="history-message">
            Loading your suggestions...
          </p>
        ) : suggestions.length === 0 ? (
          <div className="history-empty">
            <Lightbulb size={26} />
            <h3>No suggestions yet</h3>
            <p>Your submitted ideas will appear here.</p>
          </div>
        ) : (
          <div className="testimony-history-list">
            {suggestions.map((suggestion) => (
              <article
                className="testimony-history-card"
                key={suggestion._id || suggestion.id}
              >
                <div className="history-card-top">
                  <span className="history-date">
                    <Clock3 size={15} />
                    {formatDate(suggestion.createdAt)}
                  </span>

                  <span className="history-status">
                    {suggestion.status === "implemented"
                      ? "Implemented"
                      : suggestion.status === "considered"
                      ? "Considered"
                      : suggestion.status === "reviewed"
                      ? "Reviewed"
                      : "Received"}
                  </span>
                </div>

                <p className="history-content">
                  {suggestion.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Suggestions;
