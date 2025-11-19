import PropTypes from 'prop-types';
import { minutesToTime, formatDate } from '../utils/formatters.js';

const RouteDetailsModal = ({ route, onClose }) => {
  if (!route) {
    return null;
  }

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="grid" style={{ marginBottom: '1rem' }}>
          <div>
            <h3>
              {route.train.trainName} <span className="tag">#{route.routeCode}</span>
            </h3>
            <p className="muted">Runs on {route.train.runsOn}</p>
          </div>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="card">
          <h4>
            {route.origin} ➝ {route.destination}
          </h4>
          <p className="muted">{formatDate(route.stations[0]?.currentDate)}</p>
          <div className="grid" style={{ marginTop: '1rem' }}>
            {route.stations.map((station) => (
              <div key={`${station.currentStation}-${station.timeFromStart}`}>
                <strong>{station.currentStation}</strong>
                <p className="muted">{minutesToTime(station.timeFromStart)} hrs</p>
                <p className="muted">Seats: {station.remainingSeats}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

RouteDetailsModal.propTypes = {
  route: PropTypes.shape({
    routeCode: PropTypes.number,
    train: PropTypes.shape({
      trainName: PropTypes.string,
      runsOn: PropTypes.string,
    }),
    stations: PropTypes.arrayOf(
      PropTypes.shape({
        currentStation: PropTypes.string,
        timeFromStart: PropTypes.number,
        currentDate: PropTypes.string,
        remainingSeats: PropTypes.number,
      })
    ),
    origin: PropTypes.string,
    destination: PropTypes.string,
  }),
  onClose: PropTypes.func.isRequired,
};

RouteDetailsModal.defaultProps = {
  route: null,
};

export default RouteDetailsModal;

