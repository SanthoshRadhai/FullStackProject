import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';

const today = new Date().toISOString().split('T')[0];

const TrainSearchForm = ({ onSearch, loading, initialValues }) => {
  const [form, setForm] = useState(
    initialValues || {
      source: '',
      destination: '',
      date: today,
    }
  );

  useEffect(() => {
    if (initialValues) {
      setForm(initialValues);
    }
  }, [initialValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (form.source && form.destination && form.date) {
      onSearch(form);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="search-grid">
        <div className="form-group">
          <label htmlFor="source">Source station</label>
          <input
            id="source"
            name="source"
            placeholder="e.g. Mumbai Central"
            value={form.source}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="destination">Destination station</label>
          <input
            id="destination"
            name="destination"
            placeholder="e.g. Delhi Junction"
            value={form.destination}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="date">Travel date</label>
          <input id="date" name="date" type="date" value={form.date} min={today} onChange={handleChange} required />
        </div>
      </div>
      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading ? 'Searching…' : 'Search trains'}
      </button>
    </form>
  );
};

TrainSearchForm.propTypes = {
  onSearch: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  initialValues: PropTypes.shape({
    source: PropTypes.string,
    destination: PropTypes.string,
    date: PropTypes.string,
  }),
};

TrainSearchForm.defaultProps = {
  loading: false,
  initialValues: null,
};

export default TrainSearchForm;

