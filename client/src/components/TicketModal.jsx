import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import PassengerForm from './PassengerForm.jsx';
import { currency, formatDuration } from '../utils/formatters.js';
import api from '../services/api.js';
import useAuth from '../hooks/useAuth.js';

const createPassenger = () => ({
  id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
  name: '',
  age: '',
  gender: 'M',
});

const TicketModal = ({ selection, onClose, onBooked }) => {
  const { user } = useAuth();
  const [passengers, setPassengers] = useState([createPassenger()]);
  const [contactNo, setContactNo] = useState(user?.contactNo || '');
  const [email, setEmail] = useState(user?.email || '');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const fareEstimate = useMemo(() => {
    const perPassenger = Math.max(80, Math.round(selection.duration * 2.5));
    return perPassenger * passengers.length;
  }, [passengers.length, selection.duration]);

  const handlePassengerChange = (id, field, value) => {
    setPassengers((prev) => prev.map((passenger) => (passenger.id === id ? { ...passenger, [field]: value } : passenger)));
  };

  const handleAddPassenger = () => {
    setPassengers((prev) => [...prev, createPassenger()]);
  };

  const handleRemovePassenger = (id) => {
    setPassengers((prev) => prev.filter((passenger) => passenger.id !== id));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', message: '' });

    try {
      await api.post('/tickets', {
        trainId: selection.trainId,
        routeCode: selection.routeCode,
        sourceStation: selection.departureStation,
        destinationStation: selection.arrivalStation,
        contactNo,
        email,
        passengers: passengers.map((passenger) => ({
          name: passenger.name,
          age: Number(passenger.age),
          gender: passenger.gender,
        })),
      });
      setStatus({ type: 'success', message: 'Booking confirmed! You can view the ticket in your dashboard.' });
      onBooked();
      setPassengers([createPassenger()]);
    } catch (error) {
      const message = error.response?.data?.message || 'Could not complete the booking. Please try again.';
      setStatus({ type: 'danger', message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="grid">
          <div>
            <h3>Book {selection.trainName}</h3>
            <p className="muted">
              {selection.departureStation} ➝ {selection.arrivalStation} · {formatDuration(selection.duration)}
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="ticket-passengers">
            {passengers.map((passenger) => (
              <PassengerForm
                key={passenger.id}
                passenger={passenger}
                onChange={handlePassengerChange}
                onRemove={handleRemovePassenger}
                canRemove={passengers.length > 1}
              />
            ))}
          </div>
          <button type="button" className="btn btn-outline" onClick={handleAddPassenger}>
            Add passenger
          </button>
          <div className="grid grid-2" style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label htmlFor="contactNo">Contact number</label>
              <input id="contactNo" value={contactNo} onChange={(event) => setContactNo(event.target.value)} required />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="card" style={{ margin: '1.5rem 0' }}>
            <p className="muted">Estimated fare</p>
            <h2>{currency(fareEstimate)}</h2>
            <p className="muted">Final fare is confirmed after booking</p>
          </div>
          {status.message && <div className={`message ${status.type}`}>{status.message}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={submitting}>
            {submitting ? 'Processing…' : 'Confirm booking'}
          </button>
        </form>
      </div>
    </div>
  );
};

TicketModal.propTypes = {
  selection: PropTypes.shape({
    trainId: PropTypes.string.isRequired,
    trainName: PropTypes.string.isRequired,
    routeCode: PropTypes.number.isRequired,
    departureStation: PropTypes.string.isRequired,
    arrivalStation: PropTypes.string.isRequired,
    duration: PropTypes.number.isRequired,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onBooked: PropTypes.func.isRequired,
};

export default TicketModal;

