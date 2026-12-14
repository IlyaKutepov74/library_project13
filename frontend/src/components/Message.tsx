import type { ReactNode } from 'react';

interface MessageProps {
  type?: 'error' | 'success' | 'info';
  children: ReactNode;
}

export default function Message({ type = 'info', children }: MessageProps) {
  return (
    <div className={`message message--${type}`}>
      {children}
    </div>
  );
}