import { useApi } from './api';
import { stringify } from 'query-string';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);
const usePublicApi = () => useApi(LISTING_API_URL, false);

export const projectServices = {
  getProjectsByDistrictId: p =>
    usePublicApi().get(`projects/${p.districtId}/by-parent`),
  getProject: p => usePublicApi().get(`projects/${p.id}`),
  filterProjects: p => usePrivateApi().get(`projects/listing?${stringify(p)}`),
  deleteProject: p => usePrivateApi().delete('projects/' + p.id),
  publishProject: p => usePrivateApi().patch(`projects/${p.id}/publish`, p),
  fetchProject: p => usePrivateApi().get(`projects/${p.id}`),
  updateProject: p => usePrivateApi().put(`projects/${p.id}`, p),
  addProject: p => usePrivateApi().post(`projects/create`, p)
};
