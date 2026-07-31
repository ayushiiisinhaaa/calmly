import { useState } from 'react';

function Chatbot({ token }) {
  const [userInput, setUserInput] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!userInput.trim()) return;

    const nextUserMessage = { role: 'user', text: userInput };
    setHistory((prev) => [...prev, nextUserMessage]);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:4000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ userInput, sessionId: 'calmly-session' })
      });

      const data = await response.json();
      setHistory((prev) => [...prev, { role: 'assistant', text: data.response }]);
    } catch (error) {
      setHistory((prev) => [...prev, { role: 'assistant', text: 'I am having trouble replying right now. Please try again shortly.' }]);
    } finally {
      setLoading(false);
      setUserInput('');
    }
  };

  return (
    <main className="page">
      <section className="chat-card">
        <div className="card-header">
          <h2>WellBot</h2>
          <p>A calm, supportive chat experience for everyday wellbeing.</p>
        </div>
        <div className="chat-history">
          {history.length === 0 ? (
            <div className="empty-state">Share what is on your mind. I will listen and help you reflect.</div>
          ) : (
            history.map((entry, index) => (
              <div key={`${entry.role}-${index}`} className={`chat-bubble ${entry.role}`}>
                <strong>{entry.role === 'assistant' ? 'WellBot' : 'You'}</strong>
                <p>{entry.text}</p>
              </div>
            ))
          )}
          {loading ? <div className="chat-bubble assistant"><strong>WellBot</strong><p>Thinking...</p></div> : null}
        </div>
        <form onSubmit={handleSubmit} className="chat-form">
          <input value={userInput} onChange={(event) => setUserInput(event.target.value)} placeholder="Tell me how you are feeling today" />
          <button type="submit">Send</button>
        </form>
      </section>
    </main>
  );
}

export default Chatbot;
