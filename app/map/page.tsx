import { MapView } from './MapView';

// The map is personal and live (geolocation, realtime), so there is nothing
// worth prerendering. Marking the segment dynamic also stops the build from
// trying to spin up a Supabase client before any environment exists.
export const dynamic = 'force-dynamic';

export default function MapPage() {
  return <MapView />;
}
