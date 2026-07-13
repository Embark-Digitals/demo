import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../app/App';
import { DemoStateProvider } from '../app/store';
import { respond, routeQuery } from '../services/enterprise/assistant';

function renderAt(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <DemoStateProvider>
        <App />
      </DemoStateProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => localStorage.clear());

describe('assistant intent router', () => {
  it('routes natural-language questions to the right intent', () => {
    expect(routeQuery('What are people saying about us this week?')).toBe('listening');
    expect(routeQuery('Give me an executive reputation brief')).toBe('executive');
    expect(routeQuery("Scan today's media coverage")).toBe('media');
    expect(routeQuery('protest risk is spiking')).toBe('alert');
    expect(routeQuery('draft a response to the funding questions')).toBe('message');
    expect(routeQuery('search for NSFAS mentions')).toBe('search');
    expect(routeQuery('completely unrelated gibberish')).toBe('general');
  });

  it('builds grounded answers with the right card and deep link per intent', () => {
    const exec = respond('executive reputation brief', 0);
    expect(exec.intent).toBe('executive');
    expect(exec.card?.kind).toBe('kpi');
    expect(exec.route?.to).toBe('/executive');
    expect(exec.text.length).toBeGreaterThan(0);

    const listen = respond('what are people saying', 0);
    expect(listen.card?.kind).toBe('sentiment');
    expect(listen.route?.to).toBe('/listening');

    const media = respond('scan the media coverage', 0);
    expect(media.card?.kind).toBe('topics');
    expect(media.route?.to).toBe('/media');

    const search = respond('search for something', 0);
    expect(search.route?.to).toBe('/search');
    expect(search.card).toBeUndefined();
  });

  it('is deterministic for the same question and clock', () => {
    expect(JSON.stringify(respond('executive brief', 0))).toBe(
      JSON.stringify(respond('executive brief', 0)),
    );
  });
});

describe('assistant page', () => {
  it('shows the empty state with starter prompts', async () => {
    renderAt('/assistant');
    expect(await screen.findByText(/ask the intelligence, don't hunt the menu/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /what are people saying about us this week\?/i }),
    ).toBeInTheDocument();
  });

  it('answers a question and links to the full module', async () => {
    const user = userEvent.setup();
    renderAt('/assistant');
    const chip = await screen.findByRole('button', { name: /give me an executive reputation brief/i });
    await user.click(chip);
    expect(await screen.findByText(/synthetic ai output/i)).toBeInTheDocument();
    expect(screen.getByText('Executive indicators')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /open executive centre/i })).toHaveAttribute(
      'href',
      '/executive',
    );
  });
});
