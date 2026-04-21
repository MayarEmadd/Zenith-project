import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyTasks } from '../../store/slices/taskSlice';
import { CheckSquare, Calendar, Flag, MessageSquare, Loader2 } from 'lucide-react';
import TaskModal from '../../components/TaskModal/TaskModal';
import './MyTasks.css';

const MyTasks = () => {
  const dispatch = useDispatch();
  const { tasks, loading, error } = useSelector(state => state.task);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    dispatch(fetchMyTasks());
  }, [dispatch]);

  const openTask = (task) => {
    setSelectedTask(task);
  };

  const closeTask = () => {
    setSelectedTask(null);
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="tasks-loading">
        <Loader2 className="animate-spin" size={48} />
        <p>Loading your tasks...</p>
      </div>
    );
  }

  return (
    <div className="my-tasks-page">
      <div className="page-header">
        <h1 className="text-gradient">My Tasks</h1>
        <p>You have {tasks.length} tasks assigned to you across all boards.</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="tasks-list">
        {tasks.length === 0 ? (
          <div className="empty-state glass-panel">
            <CheckSquare size={48} />
            <h3>No tasks found</h3>
            <p>You don't have any tasks assigned yet. Enjoy your free time!</p>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task._id} className="task-item glass-panel" onClick={() => openTask(task)} style={{ cursor: 'pointer' }}>
              <div className="task-item-left">
                <div className={`status-dot ${task.status}`}></div>
                <div className="task-item-info">
                  <h3 className="task-item-title">{task.title}</h3>
                  <p className="task-item-desc">{task.description || 'No description'}</p>
                </div>
              </div>
              
              <div className="task-item-right">
                <div className="task-item-meta">
                   <div className="task-avatars-group" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                      {/* Creator */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Created by</span>
                        <div className="mini-avatar creator" title={`Created By: ${task.userId?.userName}`} style={{ border: '2px solid var(--accent-blue)', margin: 0 }}>
                          {task.userId?.userName?.charAt(0).toUpperCase() || 'C'}
                        </div>
                      </div>

                      {/* Assignees */}
                      {task.assignTo?.length > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Assigned to</span>
                          <div className="assignees-overlap" style={{ display: 'flex' }}>
                            {task.assignTo.map((member, i) => (
                              <div 
                                key={member._id || i} 
                                className="mini-avatar" 
                                title={`Assigned To: ${member.userName}`}
                                style={{ marginLeft: i > 0 ? '-8px' : '0' }}
                              >
                                {member.userName?.charAt(0).toUpperCase() || 'A'}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                   </div>

                  <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                    <Flag size={14} />
                    {task.priority}
                  </span>
                  {task.deadline && (
                    <span className="deadline-badge">
                      <Calendar size={14} />
                      {new Date(task.deadline).toLocaleDateString()}
                    </span>
                  )}
                  {task.comments?.length > 0 && (
                    <span className="comments-badge">
                      <MessageSquare size={14} />
                      {task.comments.length}
                    </span>
                  )}
                </div>
                <div className="task-board-name">
                   Board: {task.boardId?.title || 'Loading Board...'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          listId={selectedTask.listId} 
          closeModal={closeTask} 
        />
      )}
    </div>
  );
};

export default MyTasks;
