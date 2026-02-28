import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = '404 - Web Tech Studio';
  }, []);

  return (
    <div className="container d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '70vh' }}>
      <div className="text-center">
        <h1 className="display-4 fw-bold text-danger mt-3">404</h1>
        <h2 className="fw-bold">Page Not Found</h2>
        <p className="text-muted mb-4">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn btn-primary btn-lg">
          <i className="bi bi-house-fill me-2"></i>Back to Home
        </Link>
      </div>
    </div>
  );
}
