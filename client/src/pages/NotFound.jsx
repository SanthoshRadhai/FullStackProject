import { Link } from 'react-router-dom';

const NotFound = () => (
  <section className="section" style={{ textAlign: 'center', margin: '2rem auto', maxWidth: '640px' }}>
    <h1>404</h1>
    <p className="muted">We could not find the page you were looking for.</p>
    <Link to="/" className="btn btn-primary">
      Go home
    </Link>
  </section>
);

export default NotFound;

