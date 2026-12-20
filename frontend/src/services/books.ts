import api from '../api.js';
import type { Book, BookCreate, ListParams, BookListParams, Page } from '../types.js';

export async function getBooksPage(
    params: BookListParams = {}
): Promise<Page<Book>> {
    const { data } = await api.get<Page<Book>>('/books', { params });

    return data;
}

export async function getBooks(params: ListParams = {}): Promise<Book[]> {
    const { data } = await api.get<Book[]>('/books', { params });
    return data;
}

export async function getBook(id: number): Promise<Book> {
    const { data } = await api.get<Book>(`/books/${id}`);
    return data;
}

export async function createBook(payload: BookCreate): Promise<Book> {
    const { data } = await api.post<Book>('/books', payload);
    return data;
}

export async function deleteBook(id: number): Promise<void> {
    await api.delete(`/books/${id}`);
}

export async function updateBook(id: number, payload: BookCreate): Promise<Book> {
    const { data } = await api.put<Book>(`/books/${id}`, payload);
    return data;
}
