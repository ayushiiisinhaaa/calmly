import { useState } from 'react';

function Booking({ token }) {
  const [form, setForm] = useState({ date: '', timeSlot: '', therapistName: '', notes: '' });
  const [message, setMessage] = useState('');

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const response = await fetch('http://localhost:4000/booking', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(form)
    });

    const data = await response.json();
    setMessage(data.success ? 'Booking confirmed. A confirmation email will be sent if configured.' : data.error || 'Unable to book session');
  };

  return (
    <main className="page">
      <section className="form-card">
        <h2>Book a therapy session</h2>
        <form onSubmit={handleSubmit} className="stacked-form">
          <input name="date" type="date" onChange={handleChange} required />
          <input name="timeSlot" placeholder="Time slot" onChange={handleChange} required />
          <input name="therapistName" placeholder="Therapist name" onChange={handleChange} required />
          <textarea name="notes" placeholder="Anything you would like the therapist to know?" onChange={handleChange} />
          <button type="submit">Confirm booking</button>
        </form>
        {message ? <p className="message">{message}</p> : null}
      </section>
    </main>
  );
}

export default Booking;
