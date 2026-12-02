import { apiClient, extractData } from '../client';

export const lookupApi = {
  names: (ids) => apiClient.post('/admin/lookup', { ids }).then(extractData),
};
