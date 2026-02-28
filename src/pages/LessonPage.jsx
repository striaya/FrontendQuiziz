import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourse, checkAnswer, completeLesson } from '../services/api';

export default function LessonPage() {
  const { course_slug, lesson_id } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLesson();
  }, [lesson_id]);

  const fetchLesson = async () => {
    setLoading(true);
    try {
      const res = await getCourse(course_slug);
      const course = res.data.data;
      let found = null;
      for (const set of course.sets || []) {
        for (const l of set.lessons || []) {
          if (String(l.id) === String(lesson_id)) {
            found = l;
            break;
          }
        }
        if (found) break;
      }
      if (!found) {
        navigate(`/${course_slug}`);
        return;
      }
      setLesson(found);
      document.title = `${found.name} - Web Tech Studio`;
    } catch (e) {
      navigate(`/${course_slug}`);
    } finally {
      setLoading(false);
    }
  };

  const currentContent = lesson?.contents?.[currentIndex];
  const totalContents = lesson?.contents?.length || 0;
  const percentage = totalContents > 0 ? Math.round(((currentIndex) / totalContents) * 100) : 0;

  const handleContinue = () => {
    if (currentIndex + 1 < totalContents) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setAnswerResult(null);
    } else {
      handleComplete();
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption) return;
    setSubmitting(true);
    try {
      const res = await checkAnswer(lesson_id, currentContent.id, { option_id: selectedOption });
      setAnswerResult(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    try {
      await completeLesson(lesson_id);
    } catch (e) {}
    navigate(`/${course_slug}`);
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  if (!lesson) return null;

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {/* Header */}
          <div className="mb-4">
            <h4 className="fw-bold">{lesson.name}</h4>
            <div className="d-flex justify-content-between mb-1">
              <span className="text-muted small">Lesson Progress</span>
              <span className="fw-bold text-primary small">{percentage}% ({currentIndex}/{totalContents})</span>
            </div>
            <div className="progress" style={{ height: '8px' }}>
              <div
                className="progress-bar bg-primary"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>

          {currentContent && (
            <div className="card shadow-sm">
              <div className="card-body p-4">
                {currentContent.type === 'learn' ? (
                  <>
                    <div className="d-flex align-items-center mb-3">
                      <span className="badge bg-info me-2">Learn</span>
                      <span className="text-muted small">Content {currentIndex + 1} of {totalContents}</span>
                    </div>
                    <p className="fs-5 lh-lg">{currentContent.content}</p>
                    <div className="d-flex justify-content-end mt-4">
                      <button className="btn btn-primary px-4" onClick={handleContinue}>
                        {currentIndex + 1 < totalContents ? (
                          <><i className="bi bi-arrow-right me-2"></i>Continue</>
                        ) : (
                          <><i className="bi bi-check-lg me-2"></i>Complete Lesson</>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-flex align-items-center mb-3">
                      <span className="badge bg-warning text-dark me-2">Quiz</span>
                      <span className="text-muted small">Content {currentIndex + 1} of {totalContents}</span>
                    </div>
                    <p className="fs-5 fw-semibold mb-4">{currentContent.content}</p>
                    <div className="d-grid gap-2 mb-4">
                      {currentContent.options?.map(opt => (
                        <button
                          key={opt.id}
                          className={`btn text-start p-3 ${
                            answerResult
                              ? opt.id === selectedOption
                                ? answerResult.is_correct
                                  ? 'btn-success'
                                  : 'btn-danger'
                                : 'btn-outline-secondary'
                              : selectedOption === opt.id
                                ? 'btn-primary'
                                : 'btn-outline-secondary'
                          }`}
                          onClick={() => {
                            if (!answerResult) setSelectedOption(opt.id);
                          }}
                          disabled={!!answerResult}
                        >
                          {opt.option_text}
                        </button>
                      ))}
                    </div>

                    {answerResult && (
                      <div className={`alert ${answerResult.is_correct ? 'alert-success' : 'alert-danger'} mb-3`}>
                        {answerResult.is_correct
                          ? <><i className="bi bi-check-circle-fill me-2"></i>Correct! Great job!</>
                          : <><i className="bi bi-x-circle-fill me-2"></i>Incorrect. The correct answer is different.</>
                        }
                      </div>
                    )}

                    <div className="d-flex justify-content-end gap-2">
                      {!answerResult ? (
                        <button
                          className="btn btn-warning px-4"
                          onClick={handleSubmitAnswer}
                          disabled={!selectedOption || submitting}
                        >
                          {submitting ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                          Submit Answer
                        </button>
                      ) : answerResult.is_correct ? (
                        <button className="btn btn-primary px-4" onClick={handleContinue}>
                          {currentIndex + 1 < totalContents ? (
                            <><i className="bi bi-arrow-right me-2"></i>Continue</>
                          ) : (
                            <><i className="bi bi-check-lg me-2"></i>Complete Lesson</>
                          )}
                        </button>
                      ) : (
                        <button
                          className="btn btn-outline-danger px-4"
                          onClick={() => {
                            setSelectedOption(null);
                            setAnswerResult(null);
                          }}
                        >
                          <i className="bi bi-arrow-counterclockwise me-2"></i>Try Again
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
