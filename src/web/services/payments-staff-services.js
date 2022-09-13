import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';

const useIdentityPrivateApi = () => useApi(IDENTITY_API_URL, true);
const useListingPrivateApi = () => useApi(LISTING_API_URL, true);
const useWalletPrivateApi = () => useApi(WALLET_API_URL, true);

export const paymentsStaffServices = {
  getInvoicesByPhone: p =>
    useListingPrivateApi().get(`cpanel/invoices/flows?${stringify(p)}`),
  paymentsStaff: p => useWalletPrivateApi().post(`payments/staff`, p),
  getUserByPhone: p =>
    useIdentityPrivateApi().get(`users/by-phone?${stringify(p)}`)
};
