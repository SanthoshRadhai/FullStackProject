import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TrainSearchForm from '../components/TrainSearchForm.jsx';
import TrainCard from '../components/TrainCard.jsx';
import TicketModal from '../components/TicketModal.jsx';
import RouteDetailsModal from '../components/RouteDetailsModal.jsx';
import api from '../services/api.js';
import useAuth from '../hooks/useAuth.js';

const Home = () => {
  const navigate = useNavigate();
  const { token, role } = useAuth();
  const [searchResults, setSearchResults] = useState([]);
  const [fetching, setFetching] = useState(false);
  const [criteria, setCriteria] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [bookingSelection, setBookingSelection] = useState(null);
  const [routeDetails, setRouteDetails] = useState(null);

  const handleSearch = async (formValues) => {
    setCriteria(formValues);
    setFeedback('');
    setFetching(true);
    try {
      const { data } = await api.get('/trains/search', { params: formValues });
      setSearchResults(data.data || []);
      if (!data.data?.length) {
        setFeedback('No trains found for the selected route.');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Unable to fetch trains. Try again later.';
      setFeedback(message);
      setSearchResults([]);
    } finally {
      setFetching(false);
    }
  };

  const handleRouteDetails = async (train) => {
    try {
      const { data } = await api.get(`/trains/${train.trainId}/route`, {
        params: { routeCode: train.routeCode },
      });
      setRouteDetails(data.data);
    } catch (error) {
      const message = error.response?.data?.message || 'Could not load route information.';
      setFeedback(message);
    }
  };

  const handleBook = (train) => {
    if (!token || role !== 'user') {
      navigate('/login', { state: { from: '/' } });
      return;
    }
    setBookingSelection(train);
  };

  const handleBookingComplete = () => {
    setBookingSelection(null);
  };

  return (
    <>
      <section className="hero">
        <p className="tag">Indian Railways</p>
        <h1>Plan, book, and manage every IROR journey in one place.</h1>
        <p>
          Real-time seat availability, transparent fares, and instant ticketing built on top of our Express +
          MongoDB backend.
        </p>
      </section>
      <section className="section">
        <h2 className="section-title">Search trains</h2>
        <TrainSearchForm onSearch={handleSearch} loading={fetching} initialValues={criteria} />
        {feedback && <div className="message danger">{feedback}</div>}
      </section>
      <section className="section">
        <h2 className="section-title">Results</h2>
        {fetching && <p>Looking up trains…</p>}
        {!fetching && !searchResults.length && <p className="muted">Use the search above to find trains.</p>}
        <div className="grid">
          {searchResults.map((train) => (
            <TrainCard
              key={`${train.routeCode}-${train.trainId}`}
              train={train}
              onViewRoute={handleRouteDetails}
              onBook={handleBook}
              canBook={Boolean(token) && role === 'user'}
            />
          ))}
        </div>
      </section>
      {routeDetails && <RouteDetailsModal route={routeDetails} onClose={() => setRouteDetails(null)} />}
      {bookingSelection && (
        <TicketModal selection={bookingSelection} onClose={() => setBookingSelection(null)} onBooked={handleBookingComplete} />
      )}
    </>
  );
};

export default Home;

