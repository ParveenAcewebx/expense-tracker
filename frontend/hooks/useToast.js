'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

let toastCount = 0;
let listeners = new Set();

function dispatch(action) {
  listeners.forEach((listener) => listener(action));
}

export function toast({ title, description, variant = 'default' }) {
  const id = `toast-${Date.now()}-${toastCount++}`;
  dispatch({ type: 'ADD', toast: { id, title, description, variant, open: true } });
  return id;
}

export function useToast() {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  useEffect(() => {
    const listener = (action) => {
      if (action.type === 'ADD') {
        setToasts((prev) => [...prev, action.toast]);
        const timer = setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== action.toast.id));
          timersRef.current.delete(action.toast.id);
        }, 5000);
        timersRef.current.set(action.toast.id, timer);
      }
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      timersRef.current.forEach((timer) => clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  return { toasts, toast, dismiss };
}
