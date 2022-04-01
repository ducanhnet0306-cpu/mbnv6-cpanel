import { useApi } from './api';

const LISTTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTTING_API_URL, true);

export const filterServices = {
  getFilters: params =>
    usePrivateApi().get(`filters?keyword=${params.keyword}`),
  getFilter: params => usePrivateApi().get(`filters/${params.id}/cpanel`),
  addFilter: params => usePrivateApi().post(`filters`, params),
  updateFilter: params => usePrivateApi().put(`filters/${params.id}`, params),
  deleteFilter: params => usePrivateApi().delete(`filters/${params.id}`)
};
