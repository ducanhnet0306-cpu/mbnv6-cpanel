import { stringify } from 'query-string';
import { useApi } from './api';

//const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1';
//data_type=${p.date_type}&start_date=${p.start_date}&end_date=${p.end_date}&paygate_id=${p.paygate_id}&status=${p.status}&manage_by=${p.manage_by}&keyword_type=${p.keyword_type}&keyword=${p.keyword}&offset=${p.offset}&limit=${p.limit}
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';
const Mock_LISTING_API_URL =
  'https://620f1219ec8b2ee283329c1f.mockapi.io' + '/listing/v1/';
const useMockPrivateApi = () => useApi(Mock_LISTING_API_URL, true);
const usePrivateApi = () => useApi(LISTING_API_URL, true);

export const invoiceServices = {
  getInvoices: params =>
    useMockPrivateApi().get(`invoices?${stringify(params)}`),
  getInvoiceById: params => usePrivateApi().get(`invoices/${params.id}/detail`),
  paidInvoice: params =>
    usePrivateApi().put(`cpanels/invoices/${params.id}/paid`, params)
};
