import PropTypes from 'prop-types';
import { formatDate, formatDuration, minutesToTime } from '../utils/formatters.js';

const TrainCard = ({ train, onViewRoute, onBook, canBook }) => (
  <div className="card grid grid-2">
    <div>
      <h3>{train.trainName}</h3>
      <p className="badge">Runs on {train.runsOn}</p>
      <p className="muted">
        {train.departureStation} ➝ {train.arrivalStation}
      </p>
      <p className="muted">
        {formatDate(train.departureDate)} • {minutesToTime(train.departureTimeFromStart)} hrs
      </p>
      <p className="muted">
        Duration {formatDuration(train.duration)} · Seats left {train.availableSeats}
      </p>
    </div>
    <div className="grid">
      <button type="button" className="btn btn-outline" onClick={() => onViewRoute(train)}>
        View route
      </button>
      <button type="button" className="btn btn-primary" onClick={() => onBook(train)} disabled={!canBook}>
        {canBook ? 'Book tickets' : 'Login to book'}
      </button>
    </div>
  </div>
);

TrainCard.propTypes = {
  train: PropTypes.shape({
    trainId: PropTypes.string.isRequired,
    routeCode: PropTypes.number.isRequired,
    trainName: PropTypes.string.isRequired,
    runsOn: PropTypes.string.isRequired,
    departureStation: PropTypes.string.isRequired,
    arrivalStation: PropTypes.string.isRequired,
    departureDate: PropTypes.string,
    departureTimeFromStart: PropTypes.number.isRequired,
    arrivalTimeFromStart: PropTypes.number.isRequired,
    duration: PropTypes.number.isRequired,
    availableSeats: PropTypes.number.isRequired,
  }).isRequired,
  onViewRoute: PropTypes.func.isRequired,
  onBook: PropTypes.func.isRequired,
  canBook: PropTypes.bool,
};

TrainCard.defaultProps = {
  canBook: false,
};

export default TrainCard;

