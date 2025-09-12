import { stringify } from 'query-string';
import { useApi } from './api';

const TAX_INVOICE_API_URL = process.env.MBNV6_API_URL + '/job/v1/';
// const TAX_INVOICE_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/cpanel/';
const useTaxInvoicePrivateApi = () => useApi(TAX_INVOICE_API_URL, true);

export const taxInvoicesServices = {
  getList: p =>
    useTaxInvoicePrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  getTotal: p =>
    useTaxInvoicePrivateApi().get(`recruiters/org-audit/total?${stringify(p)}`),
  getDetailInvoice: p =>
    useTaxInvoicePrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  deleteTransaction: p =>
    useTaxInvoicePrivateApi().delete(`recruiters/org-audit?${p.id}`),

  getListInvoiceDetail: p =>
    useTaxInvoicePrivateApi().get(`recruiters/org-audit?${stringify(p)}`),
  addTransactions: p => {
    return useTaxInvoicePrivateApi().post(
      'recruiters/org-audit/invalid-msg',
      p
    );
  },
  sendMail: p => {
    return useTaxInvoicePrivateApi().post(
      'recruiters/org-audit/invalid-msg',
      p
    );
  },
  updateDetailInvoice: p => {
    return useTaxInvoicePrivateApi().post(
      'recruiters/org-audit/invalid-msg',
      p
    );
  },

  getStatisticsList: p =>
    useTaxInvoicePrivateApi().get(
      `tax-invoices/issued-tax-invoices?${stringify(p)}`
    ),
  getStatisticsTotal: p =>
    useTaxInvoicePrivateApi().get(
      `tax-invoices/issued-tax-invoices/total?${stringify(p)}`
    )
};
