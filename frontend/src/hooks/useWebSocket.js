import { useEffect, useRef } from 'react';
import useAuthStore from '../store/authStore';

export default function useWebSocket(onEvent) {
  const { token } = useAuthStore();
  const wsRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    const ws = new WebSocket(`ws://localhost:4000/ws?token=${token}`);
    wsRef.current = ws;

    ws.onmessage = (msg) => {
      try {
        const event = JSON.parse(msg.data);
        onEvent(event);
      } catch {}
    };

    ws.onclose = () => console.log('WS closed');

    return () => ws.close();
  }, [token]);
}
