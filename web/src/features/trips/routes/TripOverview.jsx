import {
  Card,
  CardHeader,
  Donut,
  KpiTile,
  PageSpinner,
} from '../../../design-system';
import { PageContainer } from '../../../components/PageContainer/PageContainer';
import { useTripStats } from '../../../lib/hooks/useTripStats';
import { useTripFinancials } from '../../../lib/hooks/useTripFinancials';
import { useActiveTripId } from '../../../lib/hooks/useSettings';
import { isTripFrozen } from '../../../lib/tripFreeze';
import { Fmt } from '../../../lib/format';
import styles from './Dashboard.module.css';

/**
 * Per-trip Overview tab — focus view for the trip currently in URL scope.
 * Replaces Section 1 of the old portfolio Dashboard.
 */
export function TripOverviewPage() {
  const { activeTripId } = useActiveTripId();
  const stats = useTripStats(activeTripId);
  const financials = useTripFinancials(activeTripId);

  if (!stats) return <PageSpinner />;

  const { frozen, reason } = isTripFrozen(stats.trip);

  return (
    <PageContainer>
      {frozen ? (
        <div className={styles.frozenBanner}>
          <span aria-hidden>🔒</span>
          <span>
            <strong>Frozen — {reason}.</strong> Pupils, attendance, itinerary, and bookings are read-only.
            Late payments are still allowed.
          </span>
        </div>
      ) : null}

      <div className={styles.kpis}>
        <KpiTile label="Flagged pupils" value={stats.flaggedCount} hint="Need follow-up" />
        {financials ? (
          <>
            <KpiTile
              label="Still to collect"
              value={Fmt.moneyPlain(financials.outstandingRevenue, financials.currency)}
              hint={`${Fmt.moneyPlain(financials.collected, financials.currency)} collected of ${Fmt.moneyPlain(financials.expected, financials.currency)} (${Fmt.percent(financials.revenuePct)})`}
            />
            <KpiTile
              label="Owed to suppliers"
              value={Fmt.moneyPlain(financials.payableToSuppliers, financials.currency)}
              hint={`${Fmt.moneyPlain(financials.expenses, financials.currency)} paid of ${Fmt.moneyPlain(financials.cost, financials.currency)} booked`}
            />
          </>
        ) : null}
        {stats.chaperones > stats.assignedStaffCount ? (
          <KpiTile
            label="Chaperone seats to fill"
            value={stats.chaperones - stats.assignedStaffCount}
            hint={`${stats.assignedStaffCount} of ${stats.chaperones} confirmed`}
          />
        ) : null}
      </div>

      <div className={styles.activeGrid}>
        <Card padded>
          <CardHeader title="Seats" subtitle={`${stats.seatsUsed} of ${stats.seatsTotal} used`} />
          <Donut
            segments={[
              { label: 'Pupils', value: stats.enrolled, colour: 'var(--navy)' },
              { label: 'Chaperones', value: stats.chaperones, colour: 'var(--gold)' },
              { label: 'Parents', value: stats.parentsJoining, colour: 'var(--info)' },
              {
                label: 'Empty seats',
                value: Math.max(0, stats.seatsLeft),
                colour: 'var(--grey-200)',
              },
            ]}
            centerLabel="of total"
            centerValue={`${stats.seatsUsed}/${stats.seatsTotal}`}
          />
        </Card>
      </div>
    </PageContainer>
  );
}
