import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Message from '../components/Message';

describe('Message', () => {
  it('renders error message', () => {
    render(<Message type="error">Текст ошибки</Message>);
    expect(screen.getByText('Текст ошибки')).toBeInTheDocument();
  });

  it('renders success message', () => {
    render(<Message type="success">Успех</Message>);
    expect(screen.getByText('Успех')).toBeInTheDocument();
  });

  it('renders info message', () => {
    render(<Message type="info">Информация</Message>);
    expect(screen.getByText('Информация')).toBeInTheDocument();
  });
});