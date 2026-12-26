import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SubNav } from '../../components/SubNav/SubNav';
import { useTripBuckets } from '../../lib/hooks/useTripBuckets';
import { TripForm } from './TripForm';

const TRIPS_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8c0 4.5-6 10-6 10S6 12.5 6 8a6 6 0 0 1 12 0Z" />
    <circle cx="12" cy="8" r="2" />
  </svg>
);

const PLUS_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

/**
 * Portfolio shell for the Trip Manager. Renders the three-tab portfolio
 * sub-nav (Overview · Active Trips · Past Trips) and owns the trip-form modal
 * for the list-level "+ New trip" action.
 *
 * Per-trip routes (`/admin/trips/:tripId/...`) use TripDetailLayout instead.
 */
export function TripsLayout() {
  const { active, past } = useTripBuckets();

  const [tripFormOpen, setTripFormOpen] = useState(false);
  const [tripFormId, setTripFormId] = useState(null);

  const openNewTrip = () => {
    setTripFormId(null);
    setTripFormOpen(true);
  };
  const openEditTrip = (id) => {
    setTripFormId(id);
    setTripFormOpen(true);
  };

  return (
    <>
      <SubNav
        title="Trips"
        icon={TRIPS_ICON}
        items={[
          { to: '/admin/trips', label: 'Overview', end: true },
          { to: '/admin/trips/active', label: 'Active trips', count: active.length },
          { to: '/admin/trips/past', label: 'Past trips', count: past.length },
        ]}
        action={{ label: 'New trip', onClick: openNewTrip, icon: PLUS_ICON }}
      />
      <Outlet context={{ openNewTrip, openEditTrip }} />
      <TripForm open={tripFormOpen} onClose={() => setTripFormOpen(false)} tripId={tripFormId} />
    </>
  );
}
