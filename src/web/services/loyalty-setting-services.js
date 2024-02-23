import { stringify } from 'query-string';
import { useApi } from './api';

const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';

const usePrivateApi = () => useApi(WALLET_API_URL, true);

export const loyaltySettingServices = {
  getLoyalties: () => usePrivateApi().get(`loyalties`),
  createLoyalty: p => usePrivateApi().post(`loyalties`, p),
  deleteLoyalty: p => usePrivateApi().delete(`loyalties/${p.id}`),
  getDetailLoyalty: p => usePrivateApi().get(`loyalties/${p.id}/detail`),
  updateLoyalty: p => usePrivateApi().put(`loyalties/${p.id}`, p),
  getSysCode: p => usePrivateApi().get(`loyalties/syscodes?${stringify(p)}`)
};
