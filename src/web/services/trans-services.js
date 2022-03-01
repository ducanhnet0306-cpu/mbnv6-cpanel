import { stringify } from 'query-string';
import { useApi } from './api';

const IDENTITY_API_URL = process.env.IDENTITY_API_URL + '/v1/';
const LISTING_API_URL = process.env.MBNV6_API_URL + '/listing/v1/';

const usePrivateApi = () => useApi(IDENTITY_API_URL, true);
const usePrivateListingApi = () => useApi(LISTING_API_URL, true);

export const transServices = {
  getUserByPhone: p => usePrivateApi().get(`users/by-phone?${stringify(p)}`),
  transfer: p => usePrivateListingApi().post('cpanel/trans/transfer', p),

  // getTransaction: p => usePrivateApi().get(`trans/details/${p.id}`),
  // getTransactions: p => usePrivateApi().get(`trans/by-user?${stringify(p)}`, p),

  getTransaction: p => {
    let temp = {};

    if (p.id === transaction.id) {
      temp = transaction;
    }

    return new Promise((resolve, reject) =>
      resolve({ success: true, response: temp })
    );
  },

  getTransactions: p => {
    let temp = [];
    let items = transactions.items;

    if (p.offset === 0) {
      temp = items.slice(0, 5);
    } else if (p.offset === 5) {
      temp = items.slice(5, 10);
    } else {
      temp = items.slice(10);
    }

    return new Promise((resolve, reject) =>
      resolve({ success: true, response: { ...transactions, items: temp } })
    );
  }
};

const transaction = {
  id: 1,
  tran_code: 'eqe3123',
  tran_date: '20/02/2021',
  bank_date: '20/02/2021',
  bank_code: 'frwewr',
  tran_type: 'deposit',
  from_account_no: '0321312341',
  to_account_no: '50435435312',
  invoice_code: 'ERWt5409543',
  paygate_name: 'Momo',
  total: 100000,
  amount: 10000,
  bonus: 10000,
  description: 'fgdfgfdg',
  is_vat: true,
  is_refunded: false,
  from_balance_amount: 10000,
  to_balance_amount: 50000,
  created: '20/20/2021',
  created_by: 'tertre'
};

const transactions = {
  items: [
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    },
    {
      id: 1,
      code: '3123',
      tran_date: '20/02/2021',
      bank_date: '20/02/2021',
      tran_type_name: '',
      from_account_no: '',
      to_account_no: '',
      created_by: '',
      invoice_code: '',
      paygate_name: 0,
      total: 1000,
      amount: 1000,
      bonus: 1000
    }
  ],
  total: 14
};
