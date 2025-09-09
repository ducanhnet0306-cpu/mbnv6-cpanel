import { stringify } from 'query-string';
import { useApi } from './api';

const TAX_INVOICE_API_URL = process.env.MBNV6_API_URL + '/job/v1/';
const useJobPrivateApi = () => useApi(TAX_INVOICE_API_URL, true);

export const taxInvoicesServices = {
  getList: p => useJobPrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  getTotal: p =>
    useJobPrivateApi().get(`recruiters/org-audit/total?${stringify(p)}`),
  getDetailInvoice: p =>
    useJobPrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  deleteTransaction: p =>
    useJobPrivateApi().delete(`recruiters/org-audit?${p.id}`)
};
