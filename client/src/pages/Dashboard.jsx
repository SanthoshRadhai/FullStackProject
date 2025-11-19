import { useEffect, useState } from 'react';
import api from '../services/api.js';
import useAuth from '../hooks/useAuth.js';
import BookingsList from '../components/BookingsList.jsx';

const Dashboard = () => {
  const { setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', contactNo: '' });
  const [profileStatus, setProfileStatus] = useState({ type: '', message: '' });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/users/me');
      setProfile(data.data);
      setProfileForm({
        firstName: data.data.firstName,
        lastName: data.data.lastName,
        contactNo: data.data.contactNo,
      });
    } catch (error) {
      setProfileStatus({ type: 'danger', message: error.response?.data?.message || 'Unable to load profile.' });
    } finally {
      setLoading(false);
    }
  };

  const loadBookings = async () => {
    try {
      const { data } = await api.get('/tickets');
      setBookings(data.data || []);
    } catch {
      // ignore in UI
    }
  };

  useEffect(() => {
    loadProfile();
    loadBookings();
  }, []);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileStatus({ type: '', message: '' });
    try {
      const { data } = await api.put('/users/me', profileForm);
      setProfile(data.data);
      setUser((current) => ({ ...current, ...data.data, role: 'user' }));
      setProfileStatus({ type: 'success', message: 'Profile updated successfully' });
    } catch (error) {
      const message = error.response?.data?.message || 'Could not update profile.';
      setProfileStatus({ type: 'danger', message });
    }
  };

  const handleCancelTicket = async (ticketId) => {
    await api.patch(`/tickets/${ticketId}/cancel`);
    loadBookings();
  };

  if (loading) {
    return <p style={{ padding: '2rem' }}>Loading your dashboard…</p>;
  }

  return (
    <>
      <section className="section">
        <h2 className="section-title">My profile</h2>
        {profile && <p className="muted">Logged in as {profile.email}</p>}
        <form onSubmit={handleProfileSubmit} className="grid" style={{ gap: '1rem' }}>
          <div className="grid grid-2">
            <div className="form-group">
              <label htmlFor="firstName">First name</label>
              <input id="firstName" name="firstName" value={profileForm.firstName} onChange={handleProfileChange} />
            </div>
            <div className="form-group">
              <label htmlFor="lastName">Last name</label>
              <input id="lastName" name="lastName" value={profileForm.lastName} onChange={handleProfileChange} />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="contactNo">Contact number</label>
            <input id="contactNo" name="contactNo" value={profileForm.contactNo} onChange={handleProfileChange} />
          </div>
          {profileStatus.message && <div className={`message ${profileStatus.type}`}>{profileStatus.message}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>
            Save changes
          </button>
        </form>
      </section>
      <section className="section">
        <h2 className="section-title">My bookings</h2>
        <BookingsList bookings={bookings} onCancel={handleCancelTicket} />
      </section>
    </>
  );
};

export default Dashboard;

