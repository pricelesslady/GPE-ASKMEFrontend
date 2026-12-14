
import { useEffect, useState } from "react";
import {
  MessageSquareText,
  ClipboardList,
  FileText,
  Lightbulb,
  Clock3,
  RefreshCw
} from "lucide-react";

import api from "../../services/api";

const getArray = (data, key) => {
  return Array.isArray(data?.[key]) ? data[key] : [];
};

const AdminDashboard = () => {
  const [statistics, setStatistics] = useState({
    testimonies: 0,
    pendingTestimonies: 0,
    quizzes: 0,
    responses: 0,
    pendingResponses: 0,
    suggestions: 0,
    pendingSuggestions: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStatistics = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        testimonyResult,
        quizResult,
        responseResult,
        suggestionResult
      ] = await Promise.all([
        api.get("/testimonies/admin"),
        api.get("/quizzes/admin"),
        api.get("/quiz-responses/admin"),
        api.get("/suggestions/admin")
      ]);

      const testimonies = getArray(
        testimonyResult.data,
        "testimonies"
      );

      const quizzes = getArray(
        quizResult.data,
        "quizzes"
      );

      const responses = getArray(
        responseResult.data,
        "responses"
      );

      const suggestions = getArray(
        suggestionResult.data,
        "suggestions"
      );

      setStatistics({
        testimonies: testimonies.length,
        pendingTestimonies: testimonies.filter(
          (item) => item.status === "submitted"
        ).length,

        quizzes: quizzes.length,

        responses: responses.length,
        pendingResponses: responses.filter(
          (item) => !item.reviewed
        ).length,

        suggestions: suggestions.length,
        pendingSuggestions: suggestions.filter(
          (item) => item.status === "new"
        ).length
      });
    } catch (err) {
      console.error("Admin statistics error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load administration statistics. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  const statisticCards = [
    {
      title: "Total testimonies",
      value: statistics.testimonies,
      description: `${statistics.pendingTestimonies} awaiting review`,
      icon: MessageSquareText
    },
    {
      title: "Quiz questions",
      value: statistics.quizzes,
      description: "Questions created",
      icon: ClipboardList
    },
    {
      title: "Quiz responses",
      value: statistics.responses,
      description: `${statistics.pendingResponses} awaiting review`,
      icon: FileText
    },
    {
      title: "Suggestions",
      value: statistics.suggestions,
      description: `${statistics.pendingSuggestions} awaiting review`,
      icon: Lightbulb
    }
  ];

  return (
    <section className="admin-dashboard">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            GPE DECEMBER HANGOUT
          </span>

          <h1>Administration overview</h1>

          <p>
            Manage member submissions and oversee your
            December Hangout activities.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchStatistics}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? "admin-refresh-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchStatistics}>
            Try again
          </button>
        </div>
      )}

      <div className="admin-section-heading">
        <div>
          <h2>Activity summary</h2>
          <p>A snapshot of activity across your workspace.</p>
        </div>
      </div>

      <div className="admin-statistics-grid">
        {statisticCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              className="admin-stat-card"
              key={card.title}
            >
              <div className="admin-stat-card-top">
                <span>{card.title}</span>

                <div className="admin-stat-icon">
                  <Icon size={19} strokeWidth={1.8} />
                </div>
              </div>

              <strong className="admin-stat-value">
                {loading ? "—" : card.value}
              </strong>

              <p>{loading ? "Loading statistics..." : card.description}</p>
            </article>
          );
        })}
      </div>

      <div className="admin-review-summary">
        <div className="admin-review-icon">
          <Clock3 size={20} />
        </div>

        <div>
          <h3>Pending reviews</h3>

          <p>
            {loading
              ? "Checking submissions..."
              : `${statistics.pendingTestimonies +
                  statistics.pendingResponses +
                  statistics.pendingSuggestions
                } submissions or responses need your attention.`}
          </p>
        </div>
      </div>
    </section>
  );
};

export default AdminDashboard;
