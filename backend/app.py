from flask import Flask, jsonify, request
from flask_cors import CORS
import psycopg2
import os

app = Flask(__name__)
CORS(app)

def get_db():
    return psycopg2.connect(
        host=os.environ.get('DB_HOST', 'postgresql'),
        database=os.environ.get('DB_NAME', 'taskflow'),
        user=os.environ.get('DB_USER', 'taskflow'),
        password=os.environ.get('DB_PASSWORD', 'taskflow123')
    )

@app.route('/health')
def health():
    return jsonify({'status': 'healthy', 'service': 'backend'})

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    conn = get_db()
    cur = conn.cursor()
    cur.execute('SELECT id, title, description, status, created_at FROM tasks ORDER BY created_at DESC')
    rows = cur.fetchall()
    tasks = [{'id': r[0], 'title': r[1], 'description': r[2],
              'status': r[3], 'created_at': str(r[4])} for r in rows]
    cur.close(); conn.close()
    return jsonify(tasks)

@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json()
    conn = get_db()
    cur = conn.cursor()
    cur.execute('INSERT INTO tasks (title, description, status) VALUES (%s, %s, %s) RETURNING id',
                (data['title'], data.get('description', ''), data.get('status', 'pending')))
    task_id = cur.fetchone()[0]
    conn.commit(); cur.close(); conn.close()
    return jsonify({'id': task_id, 'message': 'Task created'}), 201

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute('DELETE FROM tasks WHERE id = %s', (task_id,))
    conn.commit(); cur.close(); conn.close()
    return jsonify({'message': 'Task deleted'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False)
