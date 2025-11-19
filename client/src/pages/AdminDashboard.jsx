import { useEffect, useState } from 'react';
import api from '../services/api.js';
import AdminTrainForm from '../components/AdminTrainForm.jsx';
import { currency, formatDate } from '../utils/formatters.js';

const AdminDashboard = () => {
  const [trains, setTrains] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadTrains = async () => {
    const { data } = await api.get('/admin/trains');
    setTrains(data.data || []);
  };

  const loadBookings = async () => {
    const { data } = await api.get('/admin/bookings');
    setBookings(data.data || []);
  };

  useEffect(() => {
    loadTrains();
    loadBookings();
  }, []);

  const handleAddTrain = async (payload) => {
    setSubmitting(true);
    setStatus({ type: '', message: '' });
    try {
      await api.post('/admin/trains', payload);
      setStatus({ type: 'success', message: 'Train created successfully' });
      await loadTrains();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create train.';
      setStatus({ type: 'danger', message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTrain = async (trainId) => {
    await api.delete(`/admin/trains/${trainId}`);
    loadTrains();
  };

  return (
    <>
      <section className="section">
        <h2 className="section-title">Trains ({trains.length})</h2>
        <div className="grid">
          {trains.map((train) => (
            <div className="card grid grid-2" key={train._id}>
              <div>
                <h3>{train.trainName}</h3>
                <p className="muted">Runs on {train.runsOn}</p>
                <p className="muted">
                  Seats {train.totalSeats} · Start {train.startTime}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <button type="button" className="btn btn-danger" onClick={() => handleDeleteTrain(train._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        {!trains.length && <p className="muted">No trains created yet.</p>}
      </section>
      <section className="section">
        <h2 className="section-title">Add new train</h2>
        <AdminTrainForm onSubmit={handleAddTrain} loading={submitting} />
        {status.message && <div className={`message ${status.type}`}>{status.message}</div>}
      </section>
      <section className="section">
        <h2 className="section-title">All bookings ({bookings.length})</h2>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Passenger</th>
                <th>Train</th>
                <th>Route</th>
                <th>Departure</th>
                <th>Passengers</th>
                <th>Fare</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((ticket) => (
                <tr key={ticket._id}>
                  <td>
                    {ticket.user.firstName} {ticket.user.lastName}
                    <p className="muted">{ticket.user.email}</p>
                  </td>
                  <td>{ticket.train.trainName}</td>
                  <td>
                    {ticket.sourceStation} → {ticket.destinationStation}
                  </td>
                  <td>{formatDate(ticket.departureDate)}</td>
                  <td>{ticket.noOfPassenger}</td>
                  <td>{currency(ticket.price)}</td>
                  <td>{ticket.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!bookings.length && <p className="muted">No bookings recorded yet.</p>}
        </div>
      </section>
    </>
  );
};

export default AdminDashboard;

