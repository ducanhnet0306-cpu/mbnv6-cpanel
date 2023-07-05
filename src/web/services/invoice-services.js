import { stringify } from 'query-string';
import { useApi } from './api';

const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const invoiceServices = {
  getInvoices: params =>
    usePrivateApi().get(`cpanel/invoices?${stringify(params)}`),
  getInvoiceById: params => usePrivateApi().get(`invoices/${params.id}/detail`),
  paidInvoice: params =>
    usePrivateApi().put(`cpanel/invoices/${params.id}/paid`, params),
  getInvoiceTypes: () => usePrivateApi().get('invoice-types'),
  getLatestInvoices: p =>
    usePrivateApi().get(`cpanel/invoices/latest-invoices?${stringify(p)}`)
};
