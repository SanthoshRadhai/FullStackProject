import { useState } from 'react';
import PropTypes from 'prop-types';

const createStop = () => ({
  id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
  currentStation: '',
  timeFromStart: '',
  remainingSeats: '',
  currentDate: '',
});

const AdminTrainForm = ({ onSubmit, loading }) => {
  const [train, setTrain] = useState({
    trainName: '',
    runsOn: 'Daily',
    totalSeats: 1000,
    startTime: '05:00',
  });
  const [stops, setStops] = useState([createStop(), createStop()]);
  const [status, setStatus] = useState('');

  const handleTrainChange = (event) => {
    const { name, value } = event.target;
    setTrain((prev) => ({ ...prev, [name]: value }));
  };

  const handleStopChange = (id, field, value) => {
    setStops((prev) => prev.map((stop) => (stop.id === id ? { ...stop, [field]: value } : stop)));
  };

  const handleAddStop = () => {
    setStops((prev) => [...prev, createStop()]);
  };

  const handleRemoveStop = (id) => {
    setStops((prev) => prev.filter((stop) => stop.id !== id));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('');

    const formattedStops = stops
      .filter((stop) => stop.currentStation && stop.currentDate)
      .map((stop) => ({
        currentStation: stop.currentStation.trim(),
        remainingSeats: Number(stop.remainingSeats) || Number(train.totalSeats),
        timeFromStart: Number(stop.timeFromStart) || 0,
        currentDate: stop.currentDate,
      }))
      .sort((a, b) => a.timeFromStart - b.timeFromStart);

    if (formattedStops.length < 2) {
      setStatus('Add at least two stations with valid data.');
      return;
    }

    await onSubmit({
      train: {
        trainName: train.trainName.trim(),
        runsOn: train.runsOn,
        totalSeats: Number(train.totalSeats),
        startTime: train.startTime,
      },
      routes: formattedStops,
    });

    setTrain({
      trainName: '',
      runsOn: 'Daily',
      totalSeats: 1000,
      startTime: '05:00',
    });
    setStops([createStop(), createStop()]);
    setStatus('Train created successfully');
  };

  return (
    <form onSubmit={handleSubmit} className="grid" style={{ gap: '1.25rem' }}>
      <div className="grid grid-2">
        <div className="form-group">
          <label htmlFor="trainName">Train name</label>
          <input id="trainName" name="trainName" value={train.trainName} onChange={handleTrainChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="runsOn">Runs on</label>
          <input id="runsOn" name="runsOn" value={train.runsOn} onChange={handleTrainChange} />
        </div>
        <div className="form-group">
          <label htmlFor="totalSeats">Total seats</label>
          <input
            id="totalSeats"
            name="totalSeats"
            type="number"
            min="1"
            value={train.totalSeats}
            onChange={handleTrainChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="startTime">Start time</label>
          <input id="startTime" name="startTime" type="time" value={train.startTime} onChange={handleTrainChange} />
        </div>
      </div>
      <div>
        <h4>Route stops</h4>
        {stops.map((stop, index) => (
          <div className="card" key={stop.id} style={{ marginBottom: '1rem' }}>
            <div className="grid grid-2">
              <div className="form-group">
                <label htmlFor={`station-${stop.id}`}>Station name</label>
                <input
                  id={`station-${stop.id}`}
                  value={stop.currentStation}
                  onChange={(event) => handleStopChange(stop.id, 'currentStation', event.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor={`time-${stop.id}`}>Time from start (minutes)</label>
                <input
                  id={`time-${stop.id}`}
                  type="number"
                  min="0"
                  value={stop.timeFromStart}
                  onChange={(event) => handleStopChange(stop.id, 'timeFromStart', event.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor={`seats-${stop.id}`}>Remaining seats</label>
                <input
                  id={`seats-${stop.id}`}
                  type="number"
                  min="1"
                  value={stop.remainingSeats}
                  onChange={(event) => handleStopChange(stop.id, 'remainingSeats', event.target.value)}
                  placeholder={`Default ${train.totalSeats}`}
                />
              </div>
              <div className="form-group">
                <label htmlFor={`date-${stop.id}`}>Service date</label>
                <input
                  id={`date-${stop.id}`}
                  type="date"
                  value={stop.currentDate}
                  onChange={(event) => handleStopChange(stop.id, 'currentDate', event.target.value)}
                  required
                />
              </div>
            </div>
            {stops.length > 2 && index === stops.length - 1 && (
              <button type="button" className="btn btn-outline" onClick={() => handleRemoveStop(stop.id)}>
                Remove stop
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-outline" onClick={handleAddStop}>
          Add stop
        </button>
      </div>
      {status && <div className="message success">{status}</div>}
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Saving…' : 'Create train'}
      </button>
    </form>
  );
};

AdminTrainForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

AdminTrainForm.defaultProps = {
  loading: false,
};

export default AdminTrainForm;

