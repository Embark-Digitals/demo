import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../app/App';
import { DemoStateProvider } from '../app/store';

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

describe('application routes', () => {
  it('renders the overview with navigation and demo controls', () => {
    renderAt('/overview');
    const nav = screen.getAllByRole('navigation', { name: 'Primary' })[0];
    expect(within(nav).getByText('Message Lab')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /start guided demo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reset demo/i })).toBeInTheDocument();
    expect(screen.getByText('Lefokisi Demo Workspace')).toBeInTheDocument();
    expect(screen.getByText('Communications Analyst')).toBeInTheDocument();
    expect(
      screen.getAllByText(/illustrative demo data — not a live public-opinion measurement/i)
        .length,
    ).toBeGreaterThan(0);
  });

  it('renders the message lab with labelled form controls', () => {
    renderAt('/message-lab');
    expect(screen.getByLabelText('Message draft')).toBeInTheDocument();
    expect(screen.getByLabelText('Objective')).toBeInTheDocument();
    expect(screen.getByLabelText('Province or region')).toBeInTheDocument();
    expect(screen.getByLabelText('Primary language')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /run analysis/i })).toBeEnabled();
  });

  it('shows an empty state on the decision brief before any analysis', () => {
    renderAt('/decision-brief');
    expect(screen.getByText(/no analysis yet/i)).toBeInTheDocument();
  });

  it('renders the persona panel with synthetic labels', () => {
    renderAt('/personas');
    expect(
      screen.getAllByText(/synthetic research persona — not a real individual/i).length,
    ).toBe(8);
  });

  it('renders monitoring with the simulate action', () => {
    renderAt('/monitoring');
    expect(screen.getByRole('button', { name: /simulate next day/i })).toBeInTheDocument();
  });

  it('renders governance with the workflow and audit trail', () => {
    renderAt('/governance');
    expect(screen.getByText('Approval workflow')).toBeInTheDocument();
    expect(screen.getByText('Audit trail')).toBeInTheDocument();
    expect(screen.getByText(/no autonomous publishing/i)).toBeInTheDocument();
  });

  it('renders the about page loop', () => {
    renderAt('/about');
    expect(screen.getByText(/one loop: listen → test → decide → learn/i)).toBeInTheDocument();
  });

  it('redirects unknown routes to the overview', () => {
    renderAt('/nowhere');
    expect(screen.getByText(/what the conversation is telling us/i)).toBeInTheDocument();
  });

  it('provides a skip link for keyboard users', () => {
    renderAt('/overview');
    expect(screen.getByText(/skip to main content/i)).toHaveAttribute('href', '#main-content');
  });
});
