import { useQuery } from '@tanstack/react-query';
import { lookupApi } from '../api/endpoints/lookup';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Maps record IDs (users, vendors, packages, categories, bookings) to names. */
export function useNames(ids) {
  const wanted = [...new Set(ids.filter((id) => UUID.test(id ?? '')))].sort().slice(0, 500);
  const { data } = useQuery({
    queryKey: ['admin-lookup', wanted],
    queryFn: () => lookupApi.names(wanted),
    enabled: wanted.length > 0,
    staleTime: 5 * 60 * 1000,
  });
  return data ?? {};
}
