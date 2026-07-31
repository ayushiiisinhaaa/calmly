import { useEffect, useState } from 'react';

function Home() {
  const [thought, setThought] = useState('You are not alone in this.');

  useEffect(() => {
    fetch('http://localhost:4000/goodthoughts')
      .then((res) => res.json())
      .then((data) => setThought(data.joketext || data.message || 'You are not alone in this.'))
      .catch(() => setThought('You are not alone in this.'));
  }, []);

  return (
    <main className="page home">
      <section className="hero-card">
        <div>
          <p className="eyebrow">Calmly • University Wellness Support</p>
          <h1>Meet WellBot, your digital support companion.</h1>
          <p>Talk safely about stress, overwhelm, anxiety, or everyday worries. Book a therapist session and access a caregiver dashboard when you need more support.</p>
        </div>
        <div className="card-highlight">
          <h3>Today’s encouragement</h3>
          <p>“{thought}”</p>
        </div>
      </section>
    </main>
  );
}

export default Home;
