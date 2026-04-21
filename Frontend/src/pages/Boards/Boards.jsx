import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards, createBoard } from '../../store/slices/boardSlice';
import { LayoutDashboard, Plus, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Boards.css';

const Boards = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { boards, loading, error } = useSelector((state) => state.board);
  const currentUser = useSelector((state) => state.auth.user);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  useEffect(() => {
    dispatch(fetchBoards());
  }, [dispatch]);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;
    
    await dispatch(createBoard({ title: newBoardTitle }));
    setNewBoardTitle('');
    setIsModalOpen(false);
  };

  return (
    <div className="boards-page">
      <div className="boards-header-section">
        <h1 className="boards-main-title text-gradient">Your Workspace</h1>
        <p className="boards-subtitle">Manage your projects and collaborate with your team.</p>
      </div>

      {error && <div className="error-message mx-4">{error}</div>}

      <div className="boards-grid">
        {/* Create Board Card */}
        <div 
          className="board-card create-card glass-panel"
          onClick={() => setIsModalOpen(true)}
        >
          <div className="create-card-content">
            <div className="create-icon-wrapper">
              <Plus size={28} />
            </div>
            <span>Create New Board</span>
          </div>
        </div>

        {/* Welcome Empty State */}
        {!loading && boards.length === 0 && (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', gridColumn: '1 / -1' }}>
            <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Welcome to Zenith</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Create your first board to start managing your tasks.
            </p>
          </div>
        )}

        {/* Existing Boards */}
        {loading && boards.length === 0 ? (
          <div className="loading-state"><Loader2 className="animate-spin" size={32} /></div>
        ) : (
          boards.map((board) => {
            const isOwner = board.createdBy?._id === currentUser?._id || board.createdBy === currentUser?._id;
            return (
              <div 
                key={board._id} 
                className="board-card glass-panel"
                onClick={() => navigate(`/boards/${board._id}`)}
              >
                <div className="board-card-glow"></div>
                <div className="board-card-content">
                  <div className="board-card-header">
                    <LayoutDashboard className="board-icon" size={24} />
                    {isOwner ? (
                      <span className="owner-badge">Owner</span>
                    ) : (
                      <span className="member-badge">Member</span>
                    )}
                  </div>
                  <h3 className="board-title">{board.title}</h3>
                  <p className="board-desc">{board.description || 'No description provided.'}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Simple Create Board Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Create Board</h2>
            <form onSubmit={handleCreateBoard}>
              <div className="form-group">
                <label className="form-label">Board Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Project Alpha"
                  value={newBoardTitle}
                  onChange={(e) => setNewBoardTitle(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={!newBoardTitle.trim() || loading}>
                  {loading ? <Loader2 className="animate-spin" size={18} /> : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Boards;
