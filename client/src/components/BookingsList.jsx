import PropTypes from 'prop-types';
import { currency, formatDate, formatDuration, minutesToTime } from '../utils/formatters.js';

const BookingsList = ({ bookings, onCancel }) => {
  if (!bookings.length) {
    return <div className="empty-state">No bookings yet. Search trains and create your first reservation.</div>;
  }

  return (
    <div className="grid">
      {bookings.map((ticket) => (
        <div className="card" key={ticket._id}>
          <div className="grid grid-2">
            <div>
              <h3>{ticket.train.trainName}</h3>
              <p className="muted">
                {ticket.sourceStation} ➝ {ticket.destinationStation}
              </p>
              <p className="muted">
                Depart {formatDate(ticket.departureDate)} · {minutesToTime(ticket.departureTimeFromStart)} hrs
              </p>
              <p className="muted">
                Duration {formatDuration(ticket.duration)} · PNR #{ticket._id.slice(-6).toUpperCase()}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p className={`status-pill ${ticket.status === 'booked' ? 'success' : 'danger'}`}>{ticket.status}</p>
              <h2>{currency(ticket.price)}</h2>
              {ticket.status === 'booked' && (
                <button type="button" className="btn btn-outline" onClick={() => onCancel(ticket._id)}>
                  Cancel ticket
                </button>
              )}
            </div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <strong>Passengers</strong>
            <ul>
              {ticket.passengers.map((passenger) => (
                <li key={passenger._id}>
                  {passenger.name} · {passenger.age} yrs · {passenger.gender}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
};

BookingsList.propTypes = {
  bookings: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      train: PropTypes.shape({
        trainName: PropTypes.string.isRequired,
      }).isRequired,
      sourceStation: PropTypes.string.isRequired,
      destinationStation: PropTypes.string.isRequired,
      departureDate: PropTypes.string,
      departureTimeFromStart: PropTypes.number.isRequired,
      duration: PropTypes.number.isRequired,
      status: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      passengers: PropTypes.arrayOf(
        PropTypes.shape({
          _id: PropTypes.string,
          name: PropTypes.string,
          age: PropTypes.number,
          gender: PropTypes.string,
        })
      ),
    })
  ).isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default BookingsList;

