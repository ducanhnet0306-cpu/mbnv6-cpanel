import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePublicApi = () => useApi(LISTING_API_URL, false);
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const streetServices = {
  getStreets: p => usePrivateApi().get(`streets/listing?${stringify(p)}`),
  getTotalStreets: p => usePrivateApi().get(`streets/total?${stringify(p)}`),
  addStreet: p => usePrivateApi().post('streets', p),
  getStreet: p => usePrivateApi().get(`streets/${p.id}`),
  updateStreet: p => usePrivateApi().put(`streets/${p.id}`, p),
  deleteStreet: p => usePrivateApi().delete(`streets/${p.id}`),
  getStreetsByDistrictId: p =>
    usePublicApi().get(`streets/${p.districtId}/by-parent`),

  //Unapprove Streets
  getUnapproveStreets: p =>
    usePrivateApi().get(`streets/wait-for-approval?${stringify(p)}`),
  approveStreet: p => usePrivateApi().post(`streets/${p.id}/approve`, p),
  deleteUnapproveStreet: p => usePrivateApi().post(`streets/${p.id}/reject`, p),

  // Get streets by district id Cpanel.
  getStreetsCpanelByDistrictId: p =>
    usePublicApi().get(`cpanel/streets/${p.districtId}/by-parent`),
  // Add street operator.
  addStreetOperator: p => usePrivateApi().post('cpanel/streets', p),
  // Add street cpanel.
  addStreetCpanel: p =>
    usePrivateApi().post('cpanel/streets/AddStreetCpanel', p)
};
