import React, { useState, useEffect } from 'react';

const API = process.env.REACT_APP_API_URL || '';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => { fetchTasks(); }, []);

  const fetchTasks = () => {
    fetch(`${API}/api/tasks`)
      .then(r => r.json())
      .then(setTasks)
      .catch(console.error);
  };

  const addTask = () => {
    if (!title.trim()) return;
    fetch(`${API}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description: desc, status: 'pending' })
    }).then(fetchTasks);
    setTitle(''); setDesc('');
  };

  const deleteTask = (id) => {
    fetch(`${API}/api/tasks/${id}`, { method: 'DELETE' }).then(fetchTasks);
  };

  return (
    <div style={{ fontFamily: 'Arial', maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
      <h1 style={{ color: '#0A192F' }}>TaskFlow</h1>
      <p style={{ color: '#555' }}>Running on AWS EKS with Helm</p>
      <div style={{ background: '#f5f5f5', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <input value={title} onChange={e => setTitle(e.target.value)}
          placeholder='Task title' style={{ width: '100%', padding: '8px', marginBottom: '8px', boxSizing: 'border-box' }} />
        <input value={desc} onChange={e => setDesc(e.target.value)}
          placeholder='Description' style={{ width: '100%', padding: '8px', marginBottom: '8px', boxSizing: 'border-box' }} />
        <button onClick={addTask} style={{ background: '#2E86AB', color: '#fff', border: 'none', padding: '10px 20px', cursor: 'pointer', borderRadius: '4px' }}>
          Add Task
        </button>
      </div>
      {tasks.map(t => (
        <div key={t.id} style={{ border: '1px solid #ddd', borderRadius: '6px', padding: '12px', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>{t.title}</strong>
            <p style={{ margin: '4px 0', color: '#666', fontSize: '14px' }}>{t.description}</p>
            <span style={{ fontSize: '12px', background: t.status === 'in-progress' ? '#FFF3CD' : '#D4EDDA', padding: '2px 8px', borderRadius: '12px' }}>{t.status}</span>
          </div>
          <button onClick={() => deleteTask(t.id)} style={{ background: '#dc3545', color: '#fff', border: 'none', padding: '6px 12px', cursor: 'pointer', borderRadius: '4px' }}>Delete</button>
        </div>
      ))}
      {tasks.length === 0 && <p style={{ color: '#999', textAlign: 'center' }}>No tasks yet. Add one above.</p>}
    </div>
  );
}

export default App;
