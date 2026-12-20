import type { ReactNode } from 'react';

interface MessageProps {
  type?: 'error' | 'success' | 'info';
  children?: ReactNode;
}

export default function Message({ type = 'info', children }: MessageProps) {
  if (!children) {
    return null;
  }

  return (
    <div className={`message message--${type}`}>
      {children}
    </div>
  );
}