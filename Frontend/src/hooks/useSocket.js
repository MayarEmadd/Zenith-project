import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { io } from 'socket.io-client';
import { fetchBoardTasks } from '../store/slices/taskSlice';
import { fetchBoardDetails } from '../store/slices/boardSlice';
import { addNotification } from '../store/slices/notificationSlice';

const SOCKET_URL = 'http://localhost:3000';

export const useSocket = () => {
  const token = useSelector(state => state.auth.token);
  const activeBoard = useSelector(state => state.board.activeBoard);
  const dispatch = useDispatch();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    socketRef.current = io(SOCKET_URL, {
      auth: { token },
    });

    socketRef.current.on('connect', () => {
      console.log('Connected to real-time server', socketRef.current.id);
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('Socket connect error:', err.message);
    });

    socketRef.current.on('notification', (data) => {
      console.log('Real-time notification received:', data);
      
      // Standard notification addition to state
      if (data.payload) {
        dispatch(addNotification(data.payload));
      }

      // Handle UI updates based on type
      if (data.type === 'task_updated' || data.type === 'task_assigned') {
        if (activeBoard) {
           dispatch(fetchBoardTasks(activeBoard._id));
        }
      } else if (data.type === 'board_updated') {
        if (activeBoard) {
           dispatch(fetchBoardDetails(activeBoard._id));
        }
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [token, activeBoard, dispatch]);

  return socketRef.current;
};
