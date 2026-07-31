import { useEffect, useState } from 'react';

function TherapistDashboard({ token }) {
  const [bookings, setBookings] = useState([]);
  const [summary, setSummary] = useState('');
  const [messages, setMessages] = useState([
    { role: 'user', text: 'I have been feeling overwhelmed lately.' },
    { role: 'assistant', text: 'That sounds really difficult. Tell me what feels most urgent today.' }
  ]);

  useEffect(() => {
    fetch('http://localhost:4000/therapist/bookings', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => setBookings(data.bookings || []))
      .catch(() => setBookings([]));
  }, [token]);

  const handleSummarize = async () => {
    const response = await fetch('http://localhost:4000/summarize-chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ messages })
    });
    const data = await response.json();
    setSummary(data.summary || '');
  };

  return (
    <main className="page">
      <section className="card-grid">
        <div className="form-card">
          <h2>Therapist dashboard</h2>
          {bookings.length === 0 ? <p>No booked sessions yet.</p> : bookings.map((booking) => (
            <div key={booking.id} className="booking-item">
              <h3>{booking.therapistName}</h3>
              <p>{booking.date} • {booking.timeSlot}</p>
              <p>{booking.notes}</p>
            </div>
          ))}
        </div>
        <div className="form-card">
          <h2>Chat summary</h2>
          <button type="button" onClick={handleSummarize}>Generate summary</button>
          {summary ? <pre>{summary}</pre> : null}
        </div>
      </section>
    </main>
  );
}

export default TherapistDashboard;
