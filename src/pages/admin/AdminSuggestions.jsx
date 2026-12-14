
import { useCallback, useEffect, useState } from "react";
import {
  Lightbulb,
  RefreshCw,
  MessageSquareText
} from "lucide-react";

import api from "../../services/api";

const AdminSuggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/suggestions/admin");

      setSuggestions(response.data.suggestions || []);
    } catch (err) {
      console.error("Fetch suggestions error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to retrieve suggestions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-NG", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  };

  return (
    <section className="admin-suggestions">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            MEMBER FEEDBACK
          </span>

          <h1>Suggestions</h1>

          <p>
            Read ideas and suggestions submitted by members.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchSuggestions}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="testimony-admin-summary">
        <div>
          <span>Total suggestions</span>
          <strong>
            {loading ? "—" : suggestions.length}
          </strong>
        </div>
      </div>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          <span>{error}</span>

          <button type="button" onClick={fetchSuggestions}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="testimony-admin-empty">
          Loading suggestions...
        </div>
      ) : suggestions.length === 0 ? (
        <div className="testimony-admin-empty">
          <Lightbulb size={27} />

          <h3>No suggestions yet</h3>

          <p>
            Suggestions submitted by members will appear here.
          </p>
        </div>
      ) : (
        <div className="testimony-admin-list">
          {suggestions.map((suggestion) => {
            const member = suggestion.user || {};

            return (
              <article
                className="testimony-admin-card"
                key={suggestion._id}
              >
                <div className="testimony-admin-card-header">
                  <div className="testimony-admin-member">
                    <div className="testimony-admin-avatar">
                      {member.fullName
                        ?.split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase() || "MB"}
                    </div>

                    <div>
                      <strong>
                        {member.fullName || "Unknown member"}
                      </strong>

                      <span>
                        {member.email || "Email unavailable"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="testimony-admin-date">
                  Submitted {formatDate(suggestion.createdAt)}
                </div>

                <div className="suggestion-admin-content">
                  <MessageSquareText size={17} />

                  <p>{suggestion.content}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AdminSuggestions;
