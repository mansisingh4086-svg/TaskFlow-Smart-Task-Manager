import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
    const [tasks, setTasks] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'pending'
    });
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_URL}/tasks`);
            setTasks(response.data);
        } catch (error) {
            console.error('Error fetching tasks:', error);
            alert('Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) {
            alert('Title is required');
            return;
        }

        try {
            if (editingId) {
                await axios.put(`${API_URL}/tasks/${editingId}`, formData);
                setEditingId(null);
            } else {
                await axios.post(`${API_URL}/tasks`, formData);
            }
            setFormData({ title: '', description: '', status: 'pending' });
            fetchTasks();
        } catch (error) {
            console.error('Error saving task:', error);
            alert('Failed to save task');
        }
    };

    const handleEdit = (task) => {
        setFormData({
            title: task.title,
            description: task.description || '',
            status: task.status
        });
        setEditingId(task.id);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await axios.delete(`${API_URL}/tasks/${id}`);
                fetchTasks();
            } catch (error) {
                console.error('Error deleting task:', error);
                alert('Failed to delete task');
            }
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        const task = tasks.find(t => t.id === id);
        try {
            await axios.put(`${API_URL}/tasks/${id}`, { ...task, status: newStatus });
            fetchTasks();
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const getStatusColor = (status) => {
        switch(status) {
            case 'completed': return 'status-completed';
            case 'in_progress': return 'status-progress';
            default: return 'status-pending';
        }
    };

    return (
        <div className="App">
            <div className="container">
                <h1>📝 Task Manager</h1>
                
                <form onSubmit={handleSubmit} className="task-form">
                    <div className="form-group">
                        <input
                            type="text"
                            placeholder="Task Title *"
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <textarea
                            placeholder="Description"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                            rows="3"
                        />
                    </div>
                    <div className="form-group">
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({...formData, status: e.target.value})}
                        >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>
                    <button type="submit" className="btn-submit">
                        {editingId ? 'Update Task' : 'Add Task'}
                    </button>
                    {editingId && (
                        <button type="button" onClick={() => {
                            setEditingId(null);
                            setFormData({ title: '', description: '', status: 'pending' });
                        }} className="btn-cancel">
                            Cancel
                        </button>
                    )}
                </form>

                {loading ? (
                    <p className="loading">Loading tasks...</p>
                ) : (
                    <div className="tasks-list">
                        {tasks.length === 0 ? (
                            <p className="no-tasks">No tasks yet. Create your first task!</p>
                        ) : (
                            tasks.map(task => (
                                <div key={task.id} className="task-card">
                                    <div className="task-header">
                                        <h3 className="task-title">{task.title}</h3>
                                        <div className="task-actions">
                                            <button onClick={() => handleEdit(task)} className="btn-edit">
                                                Edit
                                            </button>
                                            <button onClick={() => handleDelete(task.id)} className="btn-delete">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                    {task.description && (
                                        <p className="task-description">{task.description}</p>
                                    )}
                                    <div className="task-footer">
                                        <div className="status-select">
                                            <label>Status: </label>
                                            <select
                                                value={task.status}
                                                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                className={getStatusColor(task.status)}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="in_progress">In Progress</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </div>
                                        <div className="task-date">
                                            Created: {new Date(task.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;