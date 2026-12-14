
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Send,
  Lock,
  X,
  CalendarDays,
  CircleAlert,
  LoaderCircle,
  ClipboardList,
} from "lucide-react";
import api from "../../services/api";

const initialForm = {
  question: "",
  deadline: "",
};

const AdminQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchQuizzes = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/quizzes/admin");
      setQuizzes(response.data.quizzes || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load quiz questions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const openCreateForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (quiz) => {
    setForm({
      question: quiz.question,
      deadline: quiz.deadline
        ? new Date(quiz.deadline).toISOString().slice(0, 16)
        : "",
    });

    setEditingId(quiz._id);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.question.trim()) {
      setError("Please enter a quiz question.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        question: form.question.trim(),
        deadline: form.deadline
          ? new Date(form.deadline).toISOString()
          : null,
      };

      if (editingId) {
        await api.put(`/quizzes/${editingId}`, payload);
        setMessage("Quiz question updated successfully.");
      } else {
        await api.post("/quizzes", payload);
        setMessage("Quiz question created successfully.");
      }

      resetForm();
      await fetchQuizzes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save quiz question."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (id) => {
    try {
      setActionId(id);
      setError("");
      setMessage("");

      const response = await api.patch(`/quizzes/${id}/publish`);

      setQuizzes((current) =>
        current.map((quiz) =>
          quiz._id === id ? response.data.quiz : quiz
        )
      );

      setMessage("Quiz question published successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to publish quiz question."
      );
    } finally {
      setActionId(null);
    }
  };

  const handleClose = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to close this quiz question? Members will no longer be able to submit answers."
    );

    if (!confirmed) return;

    try {
      setActionId(id);
      setError("");
      setMessage("");

      const response = await api.patch(`/quizzes/${id}/close`);

      setQuizzes((current) =>
        current.map((quiz) =>
          quiz._id === id ? response.data.quiz : quiz
        )
      );

      setMessage("Quiz question closed successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to close quiz question."
      );
    } finally {
      setActionId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleString("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getStatusClass = (status) => {
    if (status === "published") return "published";
    if (status === "closed") return "closed";
    return "draft";
  };

  const publishedCount = quizzes.filter(
    (quiz) => quiz.status === "published"
  ).length;

  const draftCount = quizzes.filter(
    (quiz) => quiz.status === "draft"
  ).length;

  const closedCount = quizzes.filter(
    (quiz) => quiz.status === "closed"
  ).length;

  return (
    <section className="admin-page">
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">ADMINISTRATION</span>
          <h1>Quiz Management</h1>
          <p>
            Create questions, manage publication, and control
            submission periods.
          </p>
        </div>

        <button
          className="admin-primary-button"
          onClick={openCreateForm}
        >
          <Plus size={18} />
          Create question
        </button>
      </div>

      {error && (
        <div className="admin-alert error">
          <CircleAlert size={17} />
          {error}
        </div>
      )}

      {message && (
        <div className="admin-alert success">
          {message}
        </div>
      )}

      <div className="quiz-statistics-grid">
        <div className="quiz-stat-card">
          <span>Total questions</span>
          <strong>{quizzes.length}</strong>
        </div>

        <div className="quiz-stat-card">
          <span>Published</span>
          <strong>{publishedCount}</strong>
        </div>

        <div className="quiz-stat-card">
          <span>Drafts</span>
          <strong>{draftCount}</strong>
        </div>

        <div className="quiz-stat-card">
          <span>Closed</span>
          <strong>{closedCount}</strong>
        </div>
      </div>

      {showForm && (
        <div className="quiz-form-card">
          <div className="quiz-form-heading">
            <div>
              <h2>
                {editingId ? "Edit question" : "Create a question"}
              </h2>
              <p>
                {editingId
                  ? "Update the question or its deadline."
                  : "Add a new Christmas quiz question."}
              </p>
            </div>

            <button
              className="quiz-icon-button"
              onClick={resetForm}
              type="button"
              aria-label="Close form"
            >
              <X size={19} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="quiz-question">
              Quiz question
            </label>

            <textarea
              id="quiz-question"
              rows="4"
              maxLength="2000"
              placeholder="Enter your Christmas quiz question..."
              value={form.question}
              onChange={(e) =>
                setForm({
                  ...form,
                  question: e.target.value,
                })
              }
              required
            />

            <div className="quiz-character-count">
              {form.question.length}/2000 characters
            </div>

            <label htmlFor="quiz-deadline">
              Submission deadline
              <span> (optional)</span>
            </label>

            <input
              id="quiz-deadline"
              type="datetime-local"
              value={form.deadline}
              min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 16)}
              onChange={(e) =>
                setForm({
                  ...form,
                  deadline: e.target.value,
                })
              }
            />

            <p className="quiz-form-note">
              Questions are saved as drafts. You must publish
              them before members can answer.
            </p>

            <div className="quiz-form-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-button"
                disabled={saving}
              >
                {saving ? (
                  <LoaderCircle size={17} className="spin" />
                ) : null}
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save changes"
                    : "Create draft"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="quiz-list-heading">
        <div>
          <h2>All quiz questions</h2>
          <p>Manage every question created for the event.</p>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">
          <LoaderCircle className="spin" size={24} />
          <span>Loading quiz questions...</span>
        </div>
      ) : quizzes.length === 0 ? (
        <div className="admin-empty-state">
          <ClipboardList size={30} />
          <h3>No quiz questions yet</h3>
          <p>Create your first question to get started.</p>
          <button
            className="admin-primary-button"
            onClick={openCreateForm}
          >
            <Plus size={17} />
            Create question
          </button>
        </div>
      ) : (
        <div className="quiz-list">
          {quizzes.map((quiz) => (
            <article className="quiz-admin-card" key={quiz._id}>
              <div className="quiz-admin-card-top">
                <span
                  className={`quiz-status ${getStatusClass(quiz.status)}`}
                >
                  {quiz.status}
                </span>

                <span className="quiz-created-date">
                  {formatDate(quiz.createdAt)}
                </span>
              </div>

              <h3>{quiz.question}</h3>

              <div className="quiz-deadline">
                <CalendarDays size={16} />
                <span>
                  Deadline: {formatDate(quiz.deadline)}
                </span>
              </div>

              <div className="quiz-admin-actions">
                {quiz.status !== "closed" && (
                  <button
                    className="admin-secondary-button"
                    onClick={() => openEditForm(quiz)}
                    disabled={actionId === quiz._id}
                  >
                    <Pencil size={15} />
                    Edit
                  </button>
                )}

                {quiz.status === "draft" && (
                  <button
                    className="admin-primary-button"
                    onClick={() => handlePublish(quiz._id)}
                    disabled={actionId === quiz._id}
                  >
                    {actionId === quiz._id ? (
                      <LoaderCircle size={16} className="spin" />
                    ) : (
                      <Send size={15} />
                    )}
                    Publish
                  </button>
                )}

                {quiz.status === "published" && (
                  <button
                    className="admin-danger-button"
                    onClick={() => handleClose(quiz._id)}
                    disabled={actionId === quiz._id}
                  >
                    {actionId === quiz._id ? (
                      <LoaderCircle size={16} className="spin" />
                    ) : (
                      <Lock size={15} />
                    )}
                    Close quiz
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default AdminQuizzes;
