import axios from 'axios';

const TaskItem = ({ task, onTaskDeleted, onTaskUpdated }) => {
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'var(--danger-color)';
      case 'Medium': return '#d29922'; // Warning color
      case 'Low': return 'var(--success-color)';
      default: return 'var(--text-secondary)';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'var(--success-color)';
      case 'In Progress': return 'var(--primary-color)';
      case 'Pending': return 'var(--text-secondary)';
      default: return 'var(--text-secondary)';
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/tasks/${task._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        onTaskDeleted(task._id);
      } catch (error) {
        console.error('Failed to delete task', error);
      }
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`http://localhost:5000/api/tasks/${task._id}`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onTaskUpdated(res.data);
    } catch (error) {
      console.error('Failed to update task', error);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '1rem', borderLeft: `4px solid ${getPriorityColor(task.priority)}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ marginBottom: '0.5rem' }}>{task.title}</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>{task.description}</p>
          
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem' }}>
            <span style={{ color: getStatusColor(task.status), fontWeight: 'bold' }}>
              • {task.status}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              Priority: {task.priority}
            </span>
            {task.dueDate && (
              <span style={{ color: 'var(--text-secondary)' }}>
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {task.status !== 'Completed' && (
             <button 
               className="btn" 
               style={{ backgroundColor: 'var(--success-color)', color: 'white', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
               onClick={() => handleStatusChange('Completed')}
             >
               Complete
             </button>
          )}
          <button 
            className="btn" 
            style={{ backgroundColor: 'var(--danger-color)', color: 'white', padding: '0.5rem 1rem', fontSize: '0.875rem' }}
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskItem;
