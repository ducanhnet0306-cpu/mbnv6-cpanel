import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
// const IDENTITY_API_URL ='https://localhost:44339/v1/';
const usePrivateApi = () => useApi(IDENTITY_API_URL, true);

export const approveStreetStatisticServices = {
  getApproveStreetStatisticsListing: p =>
    getTotalWrapper('approve-street-statistics', p, '/listing')
};

async function getTotalWrapper(uri, p, path = '') {
  let totalResponse = {};
  if (p.total_only) {
    const { response } = await usePrivateApi().get(
      `${uri}/total?${stringify(p)}`
    );
    totalResponse = response;
  }
  const newP = { ...p };
  delete newP.total_only;
  const ret = await usePrivateApi().get(`${uri}${path}?${stringify(newP)}`);
  ret.response = { ...totalResponse, ...ret.response };
  return ret;
}
