
import { useCallback, useEffect, useState } from "react";
import {
  MessageSquareText,
  CheckCircle2,
  Clock3,
  RefreshCw,
  ShieldCheck,
  LockKeyhole
} from "lucide-react";

import api from "../../services/api";

const AdminTestimonies = () => {
  const [testimonies, setTestimonies] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTestimonies = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/testimonies/admin");

      setTestimonies(response.data.testimonies || []);
    } catch (err) {
      console.error("Fetch testimonies error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to retrieve testimonies."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTestimonies();
  }, [fetchTestimonies]);

  const handleMarkReviewed = async (testimonyId) => {
    setUpdatingId(testimonyId);
    setActionError("");

    try {
      await api.patch(`/testimonies/${testimonyId}/review`);

      setTestimonies((previous) =>
        previous.map((item) =>
          item._id === testimonyId
            ? { ...item, status: "reviewed" }
            : item
        )
      );
    } catch (err) {
      console.error("Review testimony error:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to update this testimony."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredTestimonies = testimonies.filter((item) => {
    if (filter === "pending") return item.status === "submitted";
    if (filter === "reviewed") return item.status === "reviewed";
    return true;
  });

  const pendingCount = testimonies.filter(
    (item) => item.status === "submitted"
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
    <section className="admin-testimonies">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">
            MEMBER SUBMISSIONS
          </span>

          <h1>Testimony management</h1>

          <p>
            Read testimonies, check sharing consent and manage reviews.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={fetchTestimonies}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="testimony-admin-summary">
        <div>
          <span>Total testimonies</span>
          <strong>{loading ? "—" : testimonies.length}</strong>
        </div>

        <div>
          <span>Awaiting review</span>
          <strong>{loading ? "—" : pendingCount}</strong>
        </div>

        <div>
          <span>Reviewed</span>
          <strong>
            {loading
              ? "—"
              : testimonies.length - pendingCount}
          </strong>
        </div>
      </div>

      <div className="testimony-admin-toolbar">
        <div>
          <h2>All submissions</h2>
          <p>Review each member's testimony individually.</p>
        </div>

        <div className="testimony-admin-filters">
          {[
            { label: "All", value: "all" },
            { label: "Pending", value: "pending" },
            { label: "Reviewed", value: "reviewed" }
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
          <button type="button" onClick={fetchTestimonies}>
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
          Loading testimonies...
        </div>
      ) : filteredTestimonies.length === 0 ? (
        <div className="testimony-admin-empty">
          <MessageSquareText size={27} />
          <h3>No testimonies found</h3>
          <p>
            {filter === "all"
              ? "Member testimonies will appear here when submitted."
              : `There are no ${filter} testimonies at the moment.`}
          </p>
        </div>
      ) : (
        <div className="testimony-admin-list">
          {filteredTestimonies.map((testimony) => {
            const member = testimony.user || {};
            const isReviewed = testimony.status === "reviewed";
            const isUpdating = updatingId === testimony._id;

            return (
              <article
                className="testimony-admin-card"
                key={testimony._id}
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
                      <span>{member.email || "Email unavailable"}</span>
                    </div>
                  </div>

                  <span
                    className={`testimony-review-status ${
                      isReviewed ? "reviewed" : "pending"
                    }`}
                  >
                    {isReviewed ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock3 size={14} />
                    )}

                    {isReviewed ? "Reviewed" : "Pending review"}
                  </span>
                </div>

                <div className="testimony-admin-date">
                  Submitted {formatDate(testimony.createdAt)}
                </div>

                <div className="testimony-admin-content">
                  {testimony.content}
                </div>

                <div className="testimony-admin-card-footer">
                  <div
                    className={`testimony-consent ${
                      testimony.permissionToShare
                        ? "consent-granted"
                        : "consent-private"
                    }`}
                  >
                    {testimony.permissionToShare ? (
                      <ShieldCheck size={16} />
                    ) : (
                      <LockKeyhole size={16} />
                    )}

                    <span>
                      {testimony.permissionToShare
                        ? "Permission granted for public sharing"
                        : "Private — no permission to share"}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="testimony-review-button"
                    disabled={isReviewed || isUpdating}
                    onClick={() => handleMarkReviewed(testimony._id)}
                  >
                    {isUpdating
                      ? "Updating..."
                      : isReviewed
                        ? "Reviewed"
                        : "Mark as reviewed"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default AdminTestimonies;
