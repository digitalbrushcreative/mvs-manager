import { Link, useOutletContext } from 'react-router-dom';
import { Button, EmptyState, KpiTile, PageSpinner } from '../../../design-system';
import { PageContainer } from '../../../components/PageContainer/PageContainer';
import { useTrips } from '../../../lib/hooks/useTrips';
import { usePortfolioFinancials } from '../../../lib/hooks/useTripFinancials';
import { Fmt } from '../../../lib/format';
import styles from './Dashboard.module.css';

/**
 * Trips → Overview tab. Portfolio-level money across every trip; seats per
 * trip are on Active trips. Per-trip focus content lives on /admin/trips/:tripId/overview.
 */
export function TripsDashboardPage() {
  const { openNewTrip } = useOutletContext() || {};
  const { data: trips, isLoading: loadingTrips } = useTrips();
  const portfolio = usePortfolioFinancials();

  if (loadingTrips) return <PageSpinner />;

  if (!trips.length) {
    return (
      <PageContainer>
        <EmptyState
          title="No trips yet"
          description="Create your first trip to start enrolling pupils, scheduling activities, and tracking payments."
          action={
            <Button variant="primary" onClick={openNewTrip}>
              Create first trip
            </Button>
          }
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <header className={styles.sectionHead}>
        <div>
          <h2 className={styles.sectionTitle}>Portfolio overview</h2>
          <p className={styles.sectionSub}>
            Money across all trips.
          </p>
        </div>
      </header>

      <div className={styles.kpis}>
        <KpiTile
          label="Expected revenue"
          value={Fmt.moneyPlain(portfolio.expected, 'USD')}
          hint="Pupils × cost across all trips"
          accent="var(--info)"
        />
        <KpiTile
          label="Collected"
          value={Fmt.moneyPlain(portfolio.collected, 'USD')}
          hint={`${Fmt.percent(portfolio.revenuePct)} of expected · ${Fmt.moneyPlain(portfolio.outstandingRevenue, 'USD')} outstanding`}
          accent="var(--success)"
        />
        <KpiTile
          label="Net margin"
          value={Fmt.moneyPlain(portfolio.margin, 'USD')}
          hint={`Collected − expenses · ${Fmt.moneyPlain(portfolio.expenses, 'USD')} paid out`}
          accent={portfolio.margin >= 0 ? 'var(--success)' : 'var(--crimson)'}
        />
      </div>

      <p className={styles.sectionSub} style={{ marginTop: 14 }}>
        <Link to="/admin/trips/active">See active trips</Link>, with seats and money per trip.
      </p>
    </PageContainer>
  );
}
