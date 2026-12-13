import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('event booking interface', () => {
  it('renders the event discovery experience and its empty/error feedback', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network unavailable')));
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.getByText(/find your next/i)).toBeInTheDocument();
    expect(await screen.findByText(/could not load events/i)).toBeInTheDocument();
  });

  it('keeps admin dashboard links hidden for anonymous visitors', () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network unavailable')));
    render(<MemoryRouter><App /></MemoryRouter>);
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  });
});
