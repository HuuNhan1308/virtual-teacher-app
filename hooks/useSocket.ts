import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface UseSocketProps {
  url: string;
  events?: Record<string, (data: any) => void>;
}

const useSocket = ({ url, events = {} }: UseSocketProps) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<any>(null);

  useEffect(() => {
    // Initialize socket connection with explicit configuration for mobile compatibility
    const socketInstance = io(url, {
      transports: ['websocket', 'polling'], // Try WebSocket first, fallback to polling
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000, // Increase timeout for mobile networks
      forceNew: true,
      withCredentials: true
    });
    setSocket(socketInstance);

    // Connection event handlers
    socketInstance.on('connect', () => {
      console.log('Socket connected using:', socketInstance.io.engine.transport.name);
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    socketInstance.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      // Try to reconnect with polling if WebSocket fails
      if (socketInstance.io.engine.transport.name === 'websocket') {
        console.log('WebSocket transport failed, falling back to polling');
        // Force next reconnection to use polling
        socketInstance.io.opts.transports = ['polling', 'websocket'];
      }
    });

    socketInstance.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Default message handler for any message
    socketInstance.on('message', (data) => {
      console.log('Socket message received:', data);
      setLastMessage(data);
    });

    // Register custom event handlers
    Object.entries(events).forEach(([event, handler]) => {
      socketInstance.on(event, (data) => {
        // console.log(`Socket event '${event}' received:`, data);
        handler(data);
      });
    });

    // Cleanup on unmount
    return () => {
      console.log('Cleaning up socket connection');
      socketInstance.disconnect();
    };
  }, [url]);

  // Function to emit events
  const emit = (event: string, data: any) => {
    if (socket && isConnected) {
      socket.emit(event, data);
    } else {
      console.warn('Cannot emit event, socket not connected');
    }
  };

  return {
    socket,
    isConnected,
    lastMessage,
    emit
  };
};

export default useSocket; 