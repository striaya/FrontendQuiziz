import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCourses, getUserProgress } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

export default function HomePage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Home - Web Tech Studio';
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [coursesRes, progressRes] = await Promise.all([
        getCourses(),
        getUserProgress(),
      ]);
      setCourses(coursesRes.data.data.courses || []);
      const enrolled = (progressRes.data.data.progress || []).map(p => p.course.id);
      setEnrolledCourseIds(enrolled);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const enrolledCourses = courses.filter(c => enrolledCourseIds.includes(c.id));
  const availableCourses = courses.filter(c => !enrolledCourseIds.includes(c.id));

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="container py-5">

      {/* My Courses */}
      <section className="mb-5">
        <h4 className="fw-bold mb-3">
          <i className="bi bi-journal-bookmark-fill text-primary me-2"></i>
          My Courses
        </h4>
        {enrolledCourses.length === 0 ? (
          <div className="alert alert-info">
            Anda belum mendaftar di kursus apa pun. Jelajahi kursus yang tersedia di bawah ini!          
          </div>
        ) : (
          <div className="row g-3">
            {enrolledCourses.map(course => (
              <div key={course.id} className="col-md-4">
                <Link to={`/${course.slug}`} className="text-decoration-none">
                  <div className="card h-100 border-primary shadow-sm hover-card">
                    <div className="card-body">
                      <div className="d-flex align-items-center mb-2">
                        <span className="badge bg-primary me-2">Enrolled</span>
                      </div>
                      <h5 className="card-title text-dark fw-bold">{course.name}</h5>
                      <p className="card-text text-muted small">{course.description}</p>
                    </div>
                    <div className="card-footer bg-transparent border-0">
                      <span className="text-primary fw-semibold">Continue Learning →</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Available Courses */}
      <section>
        <h4 className="fw-bold mb-3">
          <i className="bi bi-grid-fill text-success me-2"></i>
          Available Courses
        </h4>
        {availableCourses.length === 0 ? (
          <div className="alert alert-secondary">
            No more courses available at the moment.
          </div>
        ) : (
          <div className="row g-3">
            {availableCourses.map(course => (
              <div key={course.id} className="col-md-4">
                <Link to={`/${course.slug}`} className="text-decoration-none">
                  <div className="card h-100 shadow-sm hover-card">
                    <div className="card-body">
                      <div className="mb-2">
                        <span className="badge bg-success">Available</span>
                      </div>
                      <h5 className="card-title text-dark fw-bold">{course.name}</h5>
                      <p className="card-text text-muted small">{course.description}</p>
                    </div>
                    <div className="card-footer bg-transparent border-0">
                      <span className="text-success fw-semibold">View Course →</span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <style>{`
        .hover-card {
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: pointer;
        }
        .hover-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important;
        }
      `}</style>
    </div>
  );
}
