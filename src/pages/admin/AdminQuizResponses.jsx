
import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Trophy,
  UserRound,
  Award
} from "lucide-react";

import api from "../../services/api";

const AdminQuizResponses = () => {
  const [responses, setResponses] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchResponses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/quiz-responses/admin");

      setResponses(response.data.responses || []);
    } catch (err) {
      console.error("Fetch quiz responses error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to retrieve quiz responses."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResponses();
  }, [fetchResponses]);

  const handleMarkReviewed = async (responseId) => {
    setUpdatingId(responseId);
    setActionError("");

    try {
      await api.patch(`/quiz-responses/${responseId}/review`);

      setResponses((previous) =>
        previous.map((item) =>
          item._id === responseId
            ? { ...item, reviewed: true }
            : item
        )
      );
    } catch (err) {
      console.error("Review quiz response error:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to update this response."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSelectWinner = async (responseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to select this member as the winner for this quiz question? Any previously selected winner for this question will be replaced."
    );

    if (!confirmed) return;

    setUpdatingId(responseId);
    setActionError("");

    try {
      const result = await api.patch(
        `/quiz-responses/${responseId}/winner`
      );

      const winner = result.data.winner;

      setResponses((previous) =>
        previous.map((item) => {
          if (String(item.quiz?._id || item.quiz) !==
              String(winner.quiz?._id || winner.quiz)) {
            return item;
          }

          return {
            ...item,
            isWinner: item._id === responseId,
            reviewed: item._id === responseId
              ? true
              : item.reviewed
          };
        })
      );
    } catch (err) {
      console.error("Select quiz winner error:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to select this winner."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredResponses = responses.filter((item) => {
    if (filter === "pending") {
      return !item.reviewed;
    }

    if (filter === "reviewed") {
      return item.reviewed;
    }

    if (filter === "winners") {
      return item.isWinner;
    }

    return true;
  });

  const pendingCount = responses.filter(
    (item) => !item.reviewed
  ).length;

  const winnerCount = responses.filter(
    (item) => item.isWinner
  ).length;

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
    <section className="admin-quiz-responses">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            MEMBER SUBMISSIONS
          </span>

          <h1>Quiz responses</h1>

          <p>
            Review submitted answers and manually select winners
            for each quiz question.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchResponses}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="testimony-admin-summary">
        <div>
          <span>Total responses</span>
          <strong>{loading ? "—" : responses.length}</strong>
        </div>

        <div>
          <span>Awaiting review</span>
          <strong>{loading ? "—" : pendingCount}</strong>
        </div>

        <div>
          <span>Selected winners</span>
          <strong>{loading ? "—" : winnerCount}</strong>
        </div>
      </div>

      <div className="testimony-admin-toolbar">
        <div>
          <h2>Submitted answers</h2>
          <p>
            Each response belongs to one member and one quiz question.
          </p>
        </div>

        <div className="testimony-admin-filters">
          {[
            { label: "All", value: "all" },
            { label: "Pending", value: "pending" },
            { label: "Reviewed", value: "reviewed" },
            { label: "Winners", value: "winners" }
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              className={filter === item.value ? "active" : ""}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="admin-dashboard-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchResponses}>
            Try again
          </button>
        </div>
      )}

      {actionError && (
        <div className="admin-dashboard-error" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="testimony-admin-empty">
          Loading quiz responses...
        </div>
      ) : filteredResponses.length === 0 ? (
        <div className="testimony-admin-empty">
          <ClipboardList size={27} />

          <h3>No quiz responses found</h3>

          <p>
            {filter === "all"
              ? "Members' submitted answers will appear here."
              : `There are no ${filter} responses at the moment.`}
          </p>
        </div>
      ) : (
        <div className="testimony-admin-list">
          {filteredResponses.map((item) => {
            const member = item.user || {};
            const quiz = item.quiz || {};
            const isUpdating = updatingId === item._id;

            return (
              <article
                className="testimony-admin-card"
                key={item._id}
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

                  <span
                    className={`testimony-review-status ${
                      item.reviewed ? "reviewed" : "pending"
                    }`}
                  >
                    {item.reviewed ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock3 size={14} />
                    )}

                    {item.reviewed ? "Reviewed" : "Pending review"}
                  </span>
                </div>

                <div className="quiz-response-question">
                  <span>QUIZ QUESTION</span>
                  <h3>
                    {quiz.question || "Question unavailable"}
                  </h3>
                </div>

                <div className="testimony-admin-date">
                  Submitted {formatDate(item.createdAt)}
                  {typeof item.wordCount === "number" && (
                    <> · {item.wordCount} words</>
                  )}
                </div>

                <div className="testimony-admin-content">
                  {item.answer}
                </div>

                {item.isWinner && (
                  <div className="quiz-winner-indicator">
                    <Trophy size={17} />
                    <span>Selected winner for this question</span>
                  </div>
                )}

                <div className="testimony-admin-card-footer">
                  <div className="quiz-response-actions">
                    <button
                      type="button"
                      className="testimony-review-button"
                      disabled={item.reviewed || isUpdating}
                      onClick={() => handleMarkReviewed(item._id)}
                    >
                      {isUpdating && !item.isWinner
                        ? "Updating..."
                        : item.reviewed
                          ? "Reviewed"
                          : "Mark as reviewed"}
                    </button>

                    <button
                      type="button"
                      className="quiz-winner-button"
                      disabled={item.isWinner || isUpdating}
                      onClick={() => handleSelectWinner(item._id)}
                    >
                      {item.isWinner ? (
                        <>
                          <Trophy size={15} />
                          Winner selected
                        </>
                      ) : isUpdating ? (
                        "Updating..."
                      ) : (
                        <>
                          <Award size={15} />
                          Select winner
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AdminQuizResponses;
