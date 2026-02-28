import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCourse, checkAnswer, completeLesson } from '../services/api';

export default function JumpPage() {
  const { course_slug, lesson_id } = useParams();
  const navigate = useNavigate();
  const [set, setSet] = useState(null);
  const [allLessons, setAllLessons] = useState([]);
  const [currentLessonIdx, setCurrentLessonIdx] = useState(0);
  const [currentContentIdx, setCurrentContentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [lesson_id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getCourse(course_slug);
      const course = res.data.data;
      let foundSet = null;
      for (const s of course.sets || []) {
        if (s.lessons?.some(l => String(l.id) === String(lesson_id))) {
          foundSet = s;
          break;
        }
      }
      if (!foundSet) {
        navigate(`/${course_slug}`);
        return;
      }
      setSet(foundSet);
      document.title = `Jump: ${foundSet.name} - Web Tech Studio`;
      setAllLessons(foundSet.lessons || []);

      // Start from the lesson_id
      const startIdx = foundSet.lessons?.findIndex(l => String(l.id) === String(lesson_id)) || 0;
      setCurrentLessonIdx(startIdx);
    } catch (e) {
      navigate(`/${course_slug}`);
    } finally {
      setLoading(false);
    }
  };

  const currentLesson = allLessons[currentLessonIdx];
  const currentContent = currentLesson?.contents?.[currentContentIdx];
  const totalContents = currentLesson?.contents?.length || 0;
  const totalLessons = allLessons.length;

  // Overall set progress
  const totalItems = allLessons.reduce((acc, l) => acc + (l.contents?.length || 0), 0);
  const completedItems = allLessons.slice(0, currentLessonIdx).reduce((acc, l) => acc + (l.contents?.length || 0), 0) + currentContentIdx;
  const percentage = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const handleContinue = async () => {
    if (currentContentIdx + 1 < totalContents) {
      setCurrentContentIdx(currentContentIdx + 1);
      setSelectedOption(null);
      setAnswerResult(null);
    } else {
      // Complete current lesson
      try {
        await completeLesson(currentLesson.id);
      } catch (e) {}

      if (currentLessonIdx + 1 < totalLessons) {
        setCurrentLessonIdx(currentLessonIdx + 1);
        setCurrentContentIdx(0);
        setSelectedOption(null);
        setAnswerResult(null);
      } else {
        // All done!
        navigate(`/${course_slug}`);
      }
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedOption) return;
    setSubmitting(true);
    try {
      const res = await checkAnswer(currentLesson.id, currentContent.id, { option_id: selectedOption });
      setAnswerResult(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  if (!set || !currentLesson) return null;

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          {/* Header */}
          <div className="mb-4">
            <div className="d-flex align-items-center mb-2">
              <span className="badge bg-warning text-dark me-2">Jump Mode</span>
              <h4 className="fw-bold mb-0">{set.name}</h4>
            </div>
            <div className="text-muted small mb-2">
              Lesson {currentLessonIdx + 1}/{totalLessons}: {currentLesson.name}
            </div>
            <div className="d-flex justify-content-between mb-1">
              <span className="text-muted small">Set Progress</span>
              <span className="fw-bold text-warning small">{percentage}%</span>
            </div>
            <div className="progress" style={{ height: '8px' }}>
              <div
                className="progress-bar bg-warning"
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
                    </div>
                    <p className="fs-5 lh-lg">{currentContent.content}</p>
                    <div className="d-flex justify-content-end mt-4">
                      <button className="btn btn-primary px-4" onClick={handleContinue}>
                        <i className="bi bi-arrow-right me-2"></i>Continue
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-flex align-items-center mb-3">
                      <span className="badge bg-warning text-dark me-2">Quiz</span>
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
                          onClick={() => { if (!answerResult) setSelectedOption(opt.id); }}
                          disabled={!!answerResult}
                        >
                          {opt.option_text}
                        </button>
                      ))}
                    </div>

                    {answerResult && (
                      <div className={`alert ${answerResult.is_correct ? 'alert-success' : 'alert-danger'} mb-3`}>
                        {answerResult.is_correct
                          ? <><i className="bi bi-check-circle-fill me-2"></i>Correct!</>
                          : <><i className="bi bi-x-circle-fill me-2"></i>Incorrect. Try again!</>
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
                          <i className="bi bi-arrow-right me-2"></i>Continue
                        </button>
                      ) : (
                        <button
                          className="btn btn-outline-danger px-4"
                          onClick={() => { setSelectedOption(null); setAnswerResult(null); }}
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
