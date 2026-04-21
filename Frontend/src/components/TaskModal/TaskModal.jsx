import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createTask, updateTask, deleteTask } from '../../store/slices/taskSlice';
import { X, AlignLeft, Calendar, Flag, User, Loader2 } from 'lucide-react';
import './TaskModal.css';

const TaskModal = ({ task, listId, closeModal }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector(state => state.task);

  const isEdit = !!task;
  
  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'Medium',
    status: task?.status || 'toDo',
    deadline: task?.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
    assignToEmails: task?.assignTo?.map(u => u.email).join(', ') || ''
  });

  // Optional: Prevent background scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'auto'; };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const submissionData = {
      ...formData,
      assignToEmails: formData.assignToEmails ? formData.assignToEmails.split(',').map(e => e.trim()).filter(e => e !== '') : []
    };

    if (isEdit) {
      await dispatch(updateTask({ taskId: task._id, data: submissionData }));
    } else {
      await dispatch(createTask({ ...submissionData, listId }));
    }
    closeModal();
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      await dispatch(deleteTask(task._id));
      closeModal();
    }
  };

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="task-modal glass-panel" onClick={e => e.stopPropagation()}>
        <div className="task-modal-header">
          <input 
            type="text" 
            name="title"
            className="task-title-input" 
            placeholder="Task title..." 
            value={formData.title}
            onChange={handleChange}
            autoFocus
          />
          <button className="icon-btn" onClick={closeModal}><X size={24} /></button>
        </div>

        <div className="task-modal-body">
          <div className="task-main-col">
            <div className="task-section">
              <div className="section-title">
                <AlignLeft size={18} />
                <span>Description</span>
              </div>
              <textarea 
                name="description"
                className="task-desc-input"
                placeholder="Add a more detailed description..."
                value={formData.description}
                onChange={handleChange}
                rows={4}
              />
            </div>

            {/* We could add Comments here later */}
          </div>

          <div className="task-side-col">
            <h4 className="side-col-title">Properties</h4>
            
            <div className="property-item">
              <Flag size={16} />
              <select name="priority" value={formData.priority} onChange={handleChange} className="property-select">
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>
            </div>

            <div className="property-item">
              <div style={{width: 16, height: 16, borderRadius: '50%', border: '2px solid var(--text-secondary)'}}></div>
              <select name="status" value={formData.status} onChange={handleChange} className="property-select">
                <option value="toDo">To Do</option>
                <option value="doing">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="property-item">
              <Calendar size={16} />
              <input 
                type="date" 
                name="deadline" 
                value={formData.deadline} 
                onChange={handleChange} 
                className="property-select"
                style={{ colorScheme: 'dark' }}
              />
            </div>

            <div className="property-item">
              <User size={16} />
              <input 
                type="text" 
                name="assignToEmails" 
                placeholder="Assign to (emails)..."
                value={formData.assignToEmails} 
                onChange={handleChange} 
                className="property-select"
              />
            </div>

            <div className="task-actions mt-4">
              <button 
                className="btn-primary w-100" 
                onClick={handleSubmit} 
                disabled={loading || !formData.title.trim()}
              >
                {loading ? <Loader2 className="animate-spin" size={18} /> : 'Save Task'}
              </button>
              
              {isEdit && (
                <button className="btn-secondary w-100 mt-2" onClick={handleDelete} style={{ color: 'var(--error)', borderColor: 'var(--error-light)' }}>
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
