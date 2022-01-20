import { stringify } from 'query-string';
import { useApi } from './api';

const MBNV6_API_URL = process.env.MBNV6_API_URL;
const usePublicApi = () => useApi(MBNV6_API_URL, false);

export const cityServices = {
  getCities: () => usePublicApi().get(`/listing/v1/cities/`),
  deleteCity: p => usePublicApi().delete(`/listing/v1/cities/${p.id}`, p),
  updateCity: p => usePublicApi().put(`/listing/v1/cities/${p.id}`, p),
  getCityById: p => usePublicApi().get(`/listing/v1/cities/${p.id}`),
  addCity: p => usePublicApi().post(`/listing/v1/cities`, p)
};
