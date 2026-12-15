import { Link } from 'react-router-dom';

export default function NotFound() {
  return <section className="not-found"><span>404</span><h1>Page not found</h1><p>The page you’re looking for doesn’t exist or has moved.</p><Link className="button button-primary" to="/">Back to dashboard</Link></section>;
}
