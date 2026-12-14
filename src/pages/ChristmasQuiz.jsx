
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  ClipboardList,
  LockKeyhole
} from "lucide-react";
import api from "../services/api";

const ChristmasQuiz = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [responses, setResponses] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchQuizData = useCallback(async () => {
    try {
      setError("");

      const [quizResponse, answerResponse] = await Promise.all([
        api.get("/quizzes/published"),
        api.get("/quiz-responses/my-responses")
      ]);

      setQuizzes(quizResponse.data.quizzes || []);
      setResponses(answerResponse.data.responses || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load the Christmas Quiz. Please refresh the page."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuizData();
  }, [fetchQuizData]);

  const countWords = (text) => {
    return text.trim()
      ? text.trim().split(/\s+/).length
      : 0;
  };

  const hasSubmitted = (quizId) => {
    return responses.some(
      (response) =>
        String(response.quiz?._id || response.quiz) === String(quizId)
    );
  };

  const handleSubmit = async (quizId) => {
    const answer = answers[quizId]?.trim() || "";

    if (!answer) {
      setError("Please write your answer before submitting.");
      return;
    }

    if (countWords(answer) > 500) {
      setError("Your answer cannot exceed 500 words.");
      return;
    }

    setError("");
    setSuccess("");
    setSubmittingId(quizId);

    try {
      const response = await api.post("/quiz-responses", {
        quizId,
        answer
      });

      if (response.data.response) {
        setResponses((previous) => [
          response.data.response,
          ...previous
        ]);
      } else {
        await fetchQuizData();
      }

      setAnswers((previous) => ({
        ...previous,
        [quizId]: ""
      }));

      setSuccess("Your answer has been submitted successfully.");
    } catch (err) {
      if (err.response?.status === 409) {
        await fetchQuizData();
        setError("You have already submitted an answer to this question.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to submit your answer. Please try again."
        );
      }
    } finally {
      setSubmittingId(null);
    }
  };

  if (loading) {
    return (
      <section className="quiz-page">
        <p className="history-message">Loading Christmas Quiz...</p>
      </section>
    );
  }



  return (
    <section className="quiz-page">
      <div className="section-heading">
        <p className="section-eyebrow">GPE END-OF-YEAR QUIZ</p>
        <h1>Entertainment with Purpose. Stories with Impact.</h1>
        <p>
          Put your knowledge to the test. Read each question carefully
          and submit your answer. <br /> 10 Questions | Reflection • Knowledge • Growth • Impact 
          <br /> This is not just a competition to see who remembers the most. It is also an opportunity to reflect on what GPE has taught, the stories we have shared,
           and how much those messages have influenced our lives.
        </p>
      </div>

      <div className="quiz-notice">
        <LockKeyhole size={19} />
        <div>
          <strong>One submission per question</strong>
          <p>
            Once you submit an answer, you cannot change or resubmit it.
            Please review your answer before submitting.
          </p>
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {success && (
        <div className="submission-success" role="status">
          <CheckCircle2 size={22} />
          <p>{success}</p>
        </div>
      )}

      {quizzes.length === 0 ? (
        <div className="quiz-empty">
          <ClipboardList size={28} />
          <h2>No questions available yet</h2>
          <p>
            Published Christmas Quiz questions will appear here.
            Please check back later.
          </p>
        </div>
      ) : (
        <div className="quiz-list">
          {quizzes.map((quiz, index) => {
            const submitted = hasSubmitted(quiz._id);
            const isClosed = quiz.status === "closed";
            const isPublished = quiz.status === "published";

            const wordCount = countWords(answers[quiz._id] || "");

            const deadlinePassed =
              quiz.deadline &&
              new Date(quiz.deadline) < new Date();

            return (
              <article className="quiz-card" key={quiz._id}>
                <div className="quiz-card-heading">
                  <span className="quiz-number">
                    QUESTION {index + 1}
                  </span>

                  {isClosed ? (
                    <span className="quiz-submitted-label">
                      <LockKeyhole size={14} />
                      Closed
                    </span>
                  ) : submitted ? (
                    <span className="quiz-submitted-label">
                      <CheckCircle2 size={14} />
                      Submitted
                    </span>
                  ) : null}
                </div>

                <h2>{quiz.question}</h2>

                {isClosed ? (
                  <div className="quiz-answered quiz-closed">
                    <LockKeyhole size={23} />
                    <div>
                      <strong>This quiz has been closed</strong>
                      <p>
                        The submission period has ended.
                        Answers are no longer being accepted for this question.
                      </p>

                      {submitted && (
                        <p>
                          Your answer was submitted before this quiz closed.
                          Please wait for the result.
                        </p>
                      )}
                    </div>
                  </div>
                ) : submitted ? (
                  <div className="quiz-answered">
                    <CheckCircle2 size={25} />
                    <div>
                      <strong>Answer submitted</strong>
                      <p>
                        You have submitted your answer.
                        Please wait for the result.
                      </p>
                    </div>
                  </div>
                ) : deadlinePassed ? (
                  <div className="quiz-answered quiz-closed">
                    <Clock3 size={23} />
                    <div>
                      <strong>Submission closed</strong>
                      <p>
                        The deadline for this question has passed.
                        Answers are no longer being accepted.
                      </p>
                    </div>
                  </div>
                ) : isPublished ? (
                  <div className="quiz-answer-form">
                    <label htmlFor={`answer-${quiz._id}`}>
                      Your answer
                    </label>

                    <textarea
                      id={`answer-${quiz._id}`}
                      rows={7}
                      maxLength={10000}
                      placeholder="Write your answer here..."
                      value={answers[quiz._id] || ""}
                      onChange={(e) =>
                        setAnswers((previous) => ({
                          ...previous,
                          [quiz._id]: e.target.value
                        }))
                      }
                    />

                    <div className="quiz-answer-footer">
                      <span
                        className={
                          wordCount > 500 ? "word-limit-error" : ""
                        }
                      >
                        {wordCount} / 500 words
                      </span>

                      <button
                        type="button"
                        className="form-submit-button"
                        disabled={
                          submittingId === quiz._id ||
                          wordCount === 0 ||
                          wordCount > 500
                        }
                        onClick={() => handleSubmit(quiz._id)}
                      >
                        {submittingId === quiz._id
                          ? "Submitting..."
                          : "Submit answer"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="quiz-answered quiz-closed">
                    <Clock3 size={23} />
                    <div>
                      <strong>Currently unavailable</strong>
                      <p>
                        This question is not currently accepting answers.
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ChristmasQuiz;
