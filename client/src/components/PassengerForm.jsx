import PropTypes from 'prop-types';

const PassengerForm = ({ passenger, onChange, onRemove, canRemove }) => (
  <div className="card">
    <div className="grid grid-2">
      <div className="form-group">
        <label htmlFor={`name-${passenger.id}`}>Name</label>
        <input
          id={`name-${passenger.id}`}
          value={passenger.name}
          onChange={(event) => onChange(passenger.id, 'name', event.target.value)}
          placeholder="Passenger name"
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor={`age-${passenger.id}`}>Age</label>
        <input
          id={`age-${passenger.id}`}
          type="number"
          min="1"
          value={passenger.age}
          onChange={(event) => onChange(passenger.id, 'age', event.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor={`gender-${passenger.id}`}>Gender</label>
        <select
          id={`gender-${passenger.id}`}
          value={passenger.gender}
          onChange={(event) => onChange(passenger.id, 'gender', event.target.value)}
        >
          <option value="M">Male</option>
          <option value="F">Female</option>
          <option value="O">Other</option>
        </select>
      </div>
      {canRemove && (
        <div className="form-group" style={{ alignItems: 'flex-end' }}>
          <button type="button" className="btn btn-outline" onClick={() => onRemove(passenger.id)}>
            Remove passenger
          </button>
        </div>
      )}
    </div>
  </div>
);

PassengerForm.propTypes = {
  passenger: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string,
    age: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    gender: PropTypes.string,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  canRemove: PropTypes.bool,
};

PassengerForm.defaultProps = {
  canRemove: true,
};

export default PassengerForm;

