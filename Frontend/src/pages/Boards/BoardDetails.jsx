import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoardDetails, createList, clearActiveBoard } from '../../store/slices/boardSlice';
import { fetchBoardTasks } from '../../store/slices/taskSlice';
import { ArrowLeft, Plus, MoreHorizontal, Loader2, MessageSquare, Flag } from 'lucide-react';
import TaskModal from '../../components/TaskModal/TaskModal';
import './BoardDetails.css';

const BoardDetails = () => {
  const { boardId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { activeBoard, lists, loading: boardLoading, error } = useSelector(state => state.board);
  const { tasks } = useSelector(state => state.task);

  const [newListTitle, setNewListTitle] = useState('');
  const [isAddingList, setIsAddingList] = useState(false);
  
  // Task Modal State
  const [activeTask, setActiveTask] = useState(null); // the task to edit
  const [activeListIdForNewTask, setActiveListIdForNewTask] = useState(null); // list id for new task

  useEffect(() => {
    dispatch(fetchBoardDetails(boardId));
    dispatch(fetchBoardTasks(boardId));

    return () => { dispatch(clearActiveBoard()); };
  }, [boardId, dispatch]);

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    await dispatch(createList({ title: newListTitle, boardId }));
    setNewListTitle('');
    setIsAddingList(false);
  };

  const openNewTaskModal = (listId) => {
    setActiveListIdForNewTask(listId);
    setActiveTask(null);
  };

  const openEditTaskModal = (task) => {
    setActiveTask(task);
    setActiveListIdForNewTask(task.listId);
  };

  const closeTaskModal = () => {
    setActiveTask(null);
    setActiveListIdForNewTask(null);
  };

  if (boardLoading && !activeBoard) {
    return <div className="board-loading"><Loader2 className="animate-spin" size={48} /></div>;
  }

  if (error || !activeBoard) {
    return (
      <div className="board-error mx-4">
        <h2>Oops! Something went wrong.</h2>
        <p>{error || 'Board not found'}</p>
        <button className="btn-primary mt-4" onClick={() => navigate('/boards')} style={{width: '200px'}}>Back to Boards</button>
      </div>
    );
  }

  return (
    <div className="board-details-page">
      {/* Top Header */}
      <div className="board-details-header glass-panel">
        <div className="header-left">
          <button className="icon-btn" onClick={() => navigate('/boards')}>
            <ArrowLeft size={20} />
          </button>
          <h1 className="board-details-title">{activeBoard.title}</h1>
        </div>
        <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div className="board-members-list" style={{ display: 'flex', marginRight: '8px' }}>
             {activeBoard.members?.map((member, i) => (
               <div 
                 key={member.userId?._id || i} 
                 className="mini-avatar" 
                 title={`${member.userId?.userName} (${member.role})`}
                 style={{ 
                   width: '32px', 
                   height: '32px', 
                   fontSize: '0.8rem',
                   border: member.role === 'admin' ? '2px solid var(--accent-emerald)' : '1px solid var(--border-color)',
                   marginLeft: '-8px',
                   zIndex: activeBoard.members.length - i
                 }}
               >
                 {member.userId?.userName?.charAt(0).toUpperCase() || 'M'}
               </div>
             ))}
          </div>
          <button className="icon-btn"><MoreHorizontal size={20} /></button>
        </div>
      </div>

      {/* Lists Horizontal Canvas */}
      <div className="lists-canvas">
        {lists.map(list => {
          const listTasks = tasks.filter(t => t.listId === list._id);
          
          return (
            <div key={list._id} className="list-wrapper glass-panel">
              <div className="list-header">
                <h3 className="list-title">{list.title}</h3>
                <button className="icon-btn-small"><MoreHorizontal size={16} /></button>
              </div>
              
              <div className="list-cards">
                {listTasks.length === 0 ? (
                  <div className="empty-tasks-placeholder">No tasks yet</div>
                ) : (
                  listTasks.map(task => (
                    <div 
                      key={task._id} 
                      className="task-card mini-card glass-panel"
                      onClick={() => openEditTaskModal(task)}
                    >
                      {task.priority === 'High' && <div className="task-priority-indicator"></div>}
                      <h4 className="task-card-title">{task.title}</h4>
                      {task.description && (
                        <p className="task-card-desc">{task.description}</p>
                      )}
                        <div className="task-card-footer">
                          <div className="task-badges">
                            {task.comments?.length > 0 && (
                              <span className="task-badge"><MessageSquare size={12}/> {task.comments.length}</span>
                            )}
                            <span className={`task-badge priority-${task.priority.toLowerCase()}`}>
                              <Flag size={12}/>
                            </span>
                          </div>
                          
                          <div className="task-avatars-combined" style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-end' }}>
                            {/* Creator */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Created by</span>
                              <div className="mini-avatar" title={`Created By: ${task.userId?.userName}`} style={{ border: '1.5px solid var(--accent-blue)', width: '20px', height: '20px', fontSize: '0.6rem', marginLeft: '0' }}>
                                {task.userId?.userName?.charAt(0).toUpperCase()}
                              </div>
                            </div>
                            
                            {/* Assigned Members */}
                            {task.assignTo?.length > 0 && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Assigned to</span>
                                <div className="task-assignees" style={{ display: 'flex' }}>
                                  {task.assignTo.map((user, i) => (
                                    <div 
                                      key={user._id || i} 
                                      className="mini-avatar" 
                                      title={`Assigned To: ${user.userName}`}
                                      style={{ width: '20px', height: '20px', fontSize: '0.6rem', marginLeft: i > 0 ? '-6px' : '0' }}
                                    >
                                      {user.userName?.charAt(0).toUpperCase()}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                    </div>
                  ))
                )}
              </div>

              <div className="list-footer">
                <button className="add-task-btn" onClick={() => openNewTaskModal(list._id)}>
                  <Plus size={16} />
                  <span>Add a task</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Add New List Button/Form */}
        <div className="add-list-wrapper">
          {!isAddingList ? (
            <button className="add-list-btn glass-panel" onClick={() => setIsAddingList(true)}>
              <Plus size={20} />
              <span>Add another list</span>
            </button>
          ) : (
            <div className="add-list-form glass-panel">
              <form onSubmit={handleCreateList}>
                <input 
                  type="text" 
                  className="form-input list-input" 
                  placeholder="Enter list title..."
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  autoFocus
                />
                <div className="add-list-actions">
                  <button type="submit" className="btn-primary small-btn" disabled={!newListTitle.trim() || boardLoading}>
                     Add List
                  </button>
                  <button type="button" className="icon-btn" onClick={() => setIsAddingList(false)}>✕</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Task Modal Container */}
      {(activeTask || activeListIdForNewTask) && (
        <TaskModal 
          task={activeTask} 
          listId={activeListIdForNewTask} 
          closeModal={closeTaskModal} 
        />
      )}
    </div>
  );
};

export default BoardDetails;
