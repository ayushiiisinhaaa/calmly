import { useEffect, useState } from 'react';

function AdminDashboard({ token }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('http://localhost:4000/admin/users', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => res.json())
      .then((data) => setUsers(data.users || []))
      .catch(() => setUsers([]));
  }, [token]);

  return (
    <main className="page">
      <section className="form-card">
        <h2>Admin dashboard</h2>
        {users.length === 0 ? <p>No users yet.</p> : users.map((user) => (
          <div key={user.id} className="booking-item">
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <p>Role: {user.role}</p>
          </div>
        ))}
      </section>
    </main>
  );
}

export default AdminDashboard;
