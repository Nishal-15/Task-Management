import { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { AuthContext } from '../context/AuthContext';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/tasks', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTasks(res.data);
      } catch (error) {
        console.error('Error fetching tasks', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();

    // Socket.io Integration
    const socket = io('http://localhost:5000');
    
    socket.on('taskCreated', (newTask) => {
      // Only add to list if it belongs to the current user
      if(newTask.user === user?._id || newTask.user === user?.id) {
        setTasks((prevTasks) => [newTask, ...prevTasks.filter(t => t._id !== newTask._id)]);
      }
    });

    socket.on('taskUpdated', (updatedTask) => {
      setTasks((prevTasks) => prevTasks.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    });

    socket.on('taskDeleted', ({ id }) => {
      setTasks((prevTasks) => prevTasks.filter((t) => t._id !== id));
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  const handleTaskAdded = (newTask) => {
    setTasks([newTask, ...tasks]);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks(tasks.filter((t) => t._id !== taskId));
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks(tasks.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
  };

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Welcome, {user?.name}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your tasks efficiently</p>
        </div>
        <button className="btn" style={{ backgroundColor: 'var(--danger-color)', color: 'white' }} onClick={logout}>
          Logout
        </button>
      </header>

      <TaskForm onTaskAdded={handleTaskAdded} />

      <div>
        <h2 style={{ marginBottom: '1.5rem' }}>Your Tasks</h2>
        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length > 0 ? (
          <div>
            {tasks.map((task) => (
              <TaskItem 
                key={task._id} 
                task={task} 
                onTaskDeleted={handleTaskDeleted}
                onTaskUpdated={handleTaskUpdated} 
              />
            ))}
          </div>
        ) : (
          <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <p style={{ color: 'var(--text-secondary)' }}>You don't have any tasks yet. Create one above!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
