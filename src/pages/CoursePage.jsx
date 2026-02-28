import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getCourse, getUserProgress, registerCourse } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function CoursePage() {
  const { course_slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, [course_slug]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [courseRes, progressRes] = await Promise.all([
        getCourse(course_slug),
        getUserProgress(),
      ]);
      const courseData = courseRes.data.data;
      setCourse(courseData);
      document.title = `${courseData.name} - Web Tech Studio`;

      const userProgress = progressRes.data.data.progress || [];
      const myProgress = userProgress.find(p => p.course.slug === course_slug);
      setProgress(myProgress || null);
    } catch (e) {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setRegistering(true);
    setError('');
    try {
      await registerCourse(course_slug);
      await fetchData();
    } catch (e) {
      setError(e.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
      <div className="spinner-border text-primary"></div>
    </div>
  );

  if (!course) return null;

  const isEnrolled = !!progress;

  // Calculate total lessons and completed lessons
  const allLessons = [];
  course.sets?.forEach(set => set.lessons?.forEach(l => allLessons.push(l)));
  const completedIds = progress?.completed_lessons?.map(l => l.id) || [];
  const totalLessons = allLessons.length;
  const completedCount = allLessons.filter(l => completedIds.includes(l.id)).length;
  const percentage = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const allCompleted = totalLessons > 0 && completedCount === totalLessons;

  // Find "current" lesson: first lesson that is not completed
  let currentLessonId = null;
  for (const lesson of allLessons) {
    if (!completedIds.includes(lesson.id)) {
      currentLessonId = lesson.id;
      break;
    }
  }

  const getLessonStatus = (lessonId) => {
    if (completedIds.includes(lessonId)) return 'completed';
    if (lessonId === currentLessonId) return 'current';
    return 'locked';
  };

  // Set that contains current lesson
  const currentSet = course.sets?.find(s => s.lessons?.some(l => l.id === currentLessonId));

  return (
    <div className="container py-5">
      {/* Certificate */}
      {isEnrolled && allCompleted && (
        <div className="card border-warning shadow mb-4 text-center p-4 bg-light">
          <div className="display-4 mb-2">🎓</div>
          <h3 className="fw-bold text-warning">Certificate of Completion</h3>
          <p className="lead">This certifies that</p>
          <h2 className="fw-bold text-primary">{user?.full_name || user?.username}</h2>
          <p className="lead">has successfully completed</p>
          <h3 className="fw-bold">{course.name}</h3>
        </div>
      )}

      <div className="row">
        <div className="col-lg-8">
          <h2 className="fw-bold mb-2">{course.name}</h2>
          <p className="text-muted mb-4">{course.description}</p>

          {error && <div className="alert alert-danger">{error}</div>}

          {!isEnrolled ? (
            <>
              {/* Not enrolled view */}
              <button
                className="btn btn-primary btn-lg mb-4"
                onClick={handleRegister}
                disabled={registering}
              >
                {registering ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-plus-circle me-2"></i>}
                Register to this course
              </button>

              <h5 className="fw-bold mb-3">Course Outline</h5>
              {course.sets?.map(set => (
                <div key={set.id} className="card mb-3">
                  <div className="card-header fw-semibold bg-light">
                    <i className="bi bi-collection me-2"></i>{set.name}
                  </div>
                  <ul className="list-group list-group-flush">
                    {set.lessons?.map(lesson => (
                      <li key={lesson.id} className="list-group-item text-muted">
                        <i className="bi bi-lock me-2"></i>{lesson.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          ) : (
            <>
              {/* Enrolled view */}
              <div className="mb-4">
                <div className="d-flex justify-content-between mb-1">
                  <span className="fw-semibold">Learning Progress</span>
                  <span className="fw-bold text-primary">{percentage}%</span>
                </div>
                <div className="progress" style={{ height: '12px' }}>
                  <div
                    className="progress-bar bg-primary"
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <small className="text-muted">{completedCount}/{totalLessons} lessons completed</small>
              </div>

              {course.sets?.map(set => {
                const isCurrentSet = currentSet?.id === set.id;
                return (
                  <div key={set.id} className="card mb-3">
                    <div className={`card-header d-flex justify-content-between align-items-center ${isCurrentSet ? 'bg-primary text-white' : 'bg-light'}`}>
                      <span className="fw-semibold"><i className="bi bi-collection me-2"></i>{set.name}</span>
                      {isCurrentSet && currentLessonId && (
                        <Link
                          to={`/${course_slug}/jump/${currentLessonId}`}
                          className="btn btn-sm btn-light fw-semibold"
                        >
                          <i className="bi bi-lightning-charge me-1"></i>Jump Here
                        </Link>
                      )}
                    </div>
                    <ul className="list-group list-group-flush">
                      {set.lessons?.map(lesson => {
                        const status = getLessonStatus(lesson.id);
                        return (
                          <li
                            key={lesson.id}
                            className={`list-group-item d-flex justify-content-between align-items-center ${status === 'locked' ? 'text-muted' : ''}`}
                          >
                            <span>
                              {status === 'locked' && <i className="bi bi-lock me-2 text-secondary"></i>}
                              {status === 'current' && <i className="bi bi-play-circle-fill me-2 text-primary"></i>}
                              {status === 'completed' && <i className="bi bi-check-circle-fill me-2 text-success"></i>}
                              {lesson.name}
                            </span>
                            <div className="d-flex align-items-center gap-2">
                              {status === 'completed' && <span className="badge bg-success">Completed</span>}
                              {status === 'current' && <span className="badge bg-primary">Current</span>}
                              {status === 'locked' && <span className="badge bg-secondary">Locked</span>}
                              {(status === 'completed' || status === 'current') && (
                                <Link
                                  to={`/${course_slug}/lessons/${lesson.id}`}
                                  className="btn btn-sm btn-outline-primary"
                                >
                                  {status === 'completed' ? 'Review' : 'Start'}
                                </Link>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
