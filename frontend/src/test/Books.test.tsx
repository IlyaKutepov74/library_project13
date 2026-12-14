import { beforeEach, describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import Books from '../pages/Books';
import { AuthContext } from '../context/AuthContext';
import * as booksService from '../services/books';
import * as catalogService from '../services/catalog';

vi.mock('../services/books');
vi.mock('../services/catalog');

const getBooks = vi.mocked(booksService.getBooks);
const getAuthors = vi.mocked(catalogService.getAuthors);
const getCategories = vi.mocked(catalogService.getCategories);
const getGenres = vi.mocked(catalogService.getGenres);

function renderBooks() {
  return render(
    <MemoryRouter>
      <AuthContext.Provider
        value={{
          token: null,
          userId: null,
          isAuthenticated: false,
          login: vi.fn(),
          logout: vi.fn(),
        }}
      >
        <Books />
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  getBooks.mockResolvedValue([]);
  getAuthors.mockResolvedValue([]);
  getCategories.mockResolvedValue([]);
  getGenres.mockResolvedValue([]);
});

describe('Books', () => {
  test('после сброса запоздавший ответ поиска не меняет каталог', async () => {
    const user = userEvent.setup();
    let finishSearch: ((value: unknown) => void) | undefined;
    const search = new Promise((resolve) => {
      finishSearch = resolve;
    });

    getBooks.mockImplementation((params?: { search?: string }) => {
      const term = params?.search;
      if (term) {
        return search as Promise<any>;
      }
      return Promise.resolve([{ id: 1, title: 'Атлас', pub_year: 2020, author_id: 1 }]);
    });

    renderBooks();

    await screen.findByText('Атлас');
    await user.type(screen.getByPlaceholderText(/Поиск по названию/i), 'море');
    await user.click(screen.getByRole('button', { name: 'Найти' }));

    expect(getBooks).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'море' })
    );

    await user.click(screen.getByRole('button', { name: 'Сбросить' }));

    finishSearch?.([{ id: 2, title: 'Запоздавший результат', pub_year: 2021, author_id: 1 }]);

    expect(await screen.findByText('Атлас')).toBeInTheDocument();
    expect(screen.queryByText('Запоздавший результат')).not.toBeInTheDocument();
  });
});