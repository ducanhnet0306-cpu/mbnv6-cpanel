import { stringify } from 'query-string';
import { useApi } from './api';

const TAX_INVOICE_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/cpanel/';
const WALLET_API_URL = process.env.MBNV6_API_URL + '/wallet/v1/';
const useTaxInvoicePrivateApi = () => useApi(TAX_INVOICE_API_URL, true);
const useTaxInvoicePrivateApi2 = () =>
  useApi('https://localhost:44331/v1/cpanel/', false);
const useWalletPrivateApi = () => useApi(WALLET_API_URL, true);

export const taxInvoicesServices = {
  getList: p =>
    useTaxInvoicePrivateApi().get(`tax-invoices/listing?${stringify(p)}`),
  getTotal: p =>
    useTaxInvoicePrivateApi().get(`tax-invoices/total?${stringify(p)}`),

  getDetailInvoice: p =>
    useTaxInvoicePrivateApi().get(`tax-invoices/${p.id}/detail`),
  deleteTransaction: p =>
    useTaxInvoicePrivateApi().delete(`tax-invoices/trans`, p),

  getListInvoiceDetail: p =>
    useTaxInvoicePrivateApi().get(
      `tax-invoices/trans/allow-invoicing?${stringify(p)}`
    ),

  // sendMail: p => {
  //   return useTaxInvoicePrivateApi().post('tax-invoices/send-email', p);
  // },
  updateDetailInvoice: p => {
    return useTaxInvoicePrivateApi().put('tax-invoices/confirm', p);
  },

  getStatisticsList: p =>
    useTaxInvoicePrivateApi2().get(
      `tax-invoices/issued-tax-invoices?${stringify(p)}`
    ),
  getStatisticsTotal: p =>
    useTaxInvoicePrivateApi2().get(
      `tax-invoices/issued-tax-invoices/total?${stringify(p)}`
    ),
  getNextInvoiceDetail: p =>
    useTaxInvoicePrivateApi().get(`tax-invoices/${p.id}/detail-next`),

  getVatInfoByUser: p =>
    useTaxInvoicePrivateApi().get(`user-taxes/${p.user_id}/detail`),
  updateVatInfoByUser: p =>
    useTaxInvoicePrivateApi().put(`user-taxes/${p.user_id}`, p),

  getProducts: () => useTaxInvoicePrivateApi().get(`tax-invoices/tax_products`),

  deleteProduct: p =>
    useTaxInvoicePrivateApi().delete(`tax-invoices/tax_products`, p),
  releaseInvoice: p =>
    useTaxInvoicePrivateApi().put(`tax-invoices/issue_tax_invoice`, p),
  //trans
  getVatByUser: p => useWalletPrivateApi().get(`user-taxes?${stringify(p)}`),
  updateVatByUser: p => useWalletPrivateApi().put(`user-taxes`, p),
  exportInvoicesVAT: p =>
    useTaxInvoicePrivateApi().post(`tax-invoices/vat-export`, p)
};
