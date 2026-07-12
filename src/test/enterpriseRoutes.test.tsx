import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

describe('enterprise routes', () => {
  it('renders the Search Centre with results and facets', async () => {
    renderAt('/search');
    expect(await screen.findByLabelText('Search query')).toBeInTheDocument();
    expect(await screen.findByText(/result facets/i)).toBeInTheDocument();
    expect((await screen.findAllByText(/social post/i)).length).toBeGreaterThan(0);
  });

  it('performs a search and can save it', async () => {
    const user = userEvent.setup();
    renderAt('/search');
    const input = await screen.findByLabelText('Search query');
    await user.clear(input);
    await user.type(input, 'community safety');
    await user.click(screen.getByRole('button', { name: /^search$/i }));
    await user.click(screen.getByRole('button', { name: /save search/i }));
    expect((await screen.findAllByText('community safety')).length).toBeGreaterThan(0);
  });

  it('renders Social Listening with a populated feed', async () => {
    renderAt('/listening');
    expect(await screen.findByRole('heading', { name: /social listening/i })).toBeInTheDocument();
    expect(await screen.findByLabelText('Live mention feed')).toBeInTheDocument();
    expect(await screen.findByText(/trending hashtags/i)).toBeInTheDocument();
  });

  it('renders Media Monitoring with coverage and journalists', async () => {
    renderAt('/media');
    expect(await screen.findByRole('heading', { name: /media monitoring/i })).toBeInTheDocument();
    expect(await screen.findByText(/most influential journalists/i)).toBeInTheDocument();
  });

  it('renders the Broadcast Monitor with a transcript', async () => {
    renderAt('/broadcast');
    expect(await screen.findByText(/live broadcast monitor/i)).toBeInTheDocument();
    expect(await screen.findByLabelText('Rolling transcript')).toBeInTheDocument();
    expect(await screen.findByLabelText('Seek within segment')).toBeInTheDocument();
  });

  it('renders Alerts and acknowledges one', async () => {
    const user = userEvent.setup();
    renderAt('/alerts');
    const ackButtons = await screen.findAllByRole('button', { name: /acknowledge/i });
    await user.click(ackButtons[0]);
    expect((await screen.findAllByText('acknowledged')).length).toBeGreaterThan(0);
  });

  it('renders Stakeholder Intelligence with meters and watchlist', async () => {
    renderAt('/stakeholders');
    expect(await screen.findByText(/stakeholder intelligence/i)).toBeInTheDocument();
    expect((await screen.findAllByRole('meter')).length).toBeGreaterThan(0);
  });

  it('renders Influencer Intelligence with fictional-record labelling', async () => {
    renderAt('/influencers');
    expect(await screen.findByText(/influencer intelligence/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/synthetic research personas never post publicly/i),
    ).toBeInTheDocument();
  });

  it('creates a campaign in the Campaign Centre', async () => {
    const user = userEvent.setup();
    renderAt('/campaigns');
    await user.click(await screen.findByRole('button', { name: /create campaign/i }));
    expect((await screen.findAllByText(/yours/i)).length).toBeGreaterThan(0);
  });

  it('generates a report in the Reports Centre', async () => {
    const user = userEvent.setup();
    renderAt('/reports');
    await user.click(await screen.findByRole('button', { name: /generate report/i }));
    expect((await screen.findAllByText(/executive intelligence —/i)).length).toBeGreaterThan(0);
  });

  it('renders the Executive Centre with drillable KPIs', async () => {
    const user = userEvent.setup();
    renderAt('/executive');
    expect((await screen.findAllByText(/reputation index/i)).length).toBeGreaterThan(0);
    await user.click(await screen.findByRole('button', { name: /net public sentiment/i }));
    expect(await screen.findByText(/supporting records — net public sentiment/i)).toBeInTheDocument();
  });

  it('renders Settings and persists a change', async () => {
    const user = userEvent.setup();
    renderAt('/settings');
    await user.click(await screen.findByRole('button', { name: /professional light/i }));
    expect(screen.getByRole('button', { name: /professional light/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('shows synthetic AI output labelling on intelligence pages', async () => {
    renderAt('/listening');
    expect(await screen.findByText(/synthetic ai output/i)).toBeInTheDocument();
    expect(await screen.findByText(/confidence/i)).toBeInTheDocument();
  });

  it('shows saved searches as custom watch rules on the Alerts page', async () => {
    const user = userEvent.setup();
    renderAt('/search');
    const input = await screen.findByLabelText('Search query');
    await user.clear(input);
    await user.type(input, 'deadline documents');
    await user.click(screen.getByRole('button', { name: /^search$/i }));
    await user.click(screen.getByRole('button', { name: /save search/i }));

    // The saved search must surface in Alerts as a watch rule with matches.
    await user.click((await screen.findAllByRole('link', { name: 'Alerts' }))[0]);
    expect(await screen.findByText(/custom watch rules/i)).toBeInTheDocument();
    expect((await screen.findAllByText(/matching records/i)).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /open in search/i })).toBeInTheDocument();
  });

  it('expands executive drill-downs beyond the first six records', async () => {
    const user = userEvent.setup();
    renderAt('/executive');
    await user.click(await screen.findByRole('button', { name: /net public sentiment/i }));
    const before = screen.getAllByText(/social post/i).length;
    await user.click(screen.getByRole('button', { name: /show more supporting records/i }));
    expect(screen.getAllByText(/social post/i).length).toBeGreaterThan(before);
  });
});
