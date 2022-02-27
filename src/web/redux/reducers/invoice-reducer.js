import { addIndex, getPageInfo, unicode } from 'utils';
import { invoiceAction } from 'redux/actions/invoice-action';
import { fabClasses } from '@mui/material';

export const initialState = {
  isFirstLoad: true,

  invoices: {
    items: [],
    total: 0,
    hasNext: false,
    loading: false,
    error: undefined,

    // GET /invoices
    date_type: '',
    start_date: new Date(),
    end_date: new Date(),
    paygate_id: 0,
    status: 0,
    manage_by: 0,
    keyword_type: '',
    keyword: '',
    offset: 0,
    limit: 20
  },

  invoice: {
    code: '',
    classified_id: 0,
    discount_amount: 0,
    coupon_code: '',
    coupon_amount: 0,
    amount: 0,
    is_paid: 0,
    payment_date: null,
    paygate_date: null,
    tran_code: '',
    service_name: '',
    quantity: 0,
    service_date: null,
    description: '',
    customer_id: 0,
    phones: [],
    manage_by: 0,
    created: null,
    created_by: '',

    loading: false,
    error: undefined
  },
  invoiceDetails: {
    details: [
      { id: 1, name: 'Mã hóa đơn', typeName: 'code' },
      { id: 2, name: 'Mã tin', typeName: 'tran_id' },
      { id: 3, name: 'Chiết khấu', typeName: 'discount_amount' },
      { id: 4, name: 'Mã giảm giá', typeName: 'coupon_code' },
      { id: 5, name: 'Số tiền giảm giá', typeName: 'coupon_amount' },
      { id: 6, name: 'Số tiền', typeName: 'amount' },
      { id: 7, name: 'Trạng thái', typeName: 'is_paid' },
      { id: 8, name: 'Cổng thanh toán', typeName: 'paygate_id' },
      { id: 9, name: 'Mã giao dịch', typeName: 'tran_code' },
      { id: 10, name: 'Thụ hưởng', typeName: 'manage_by' },
      { id: 11, name: 'Ngày tạo', typeName: 'created' },
      { id: 12, name: 'Tạo bởi', typeName: 'created_by' },
      { id: 13, name: 'Diễn giải', typeName: 'description' }
    ],
    service: [
      { id: 14, name: 'Dịch vụ', typeName: 'service_name' },
      { id: 15, name: 'Số ngày', typeName: 'quantity' },
      { id: 16, name: 'Ngày bắt đầu dịch vụ', typeName: 'service_date' }
    ],
    customerInfo: [
      { id: 17, name: 'Mã khách hàng', typeName: 'customer_id' },
      { id: 18, name: 'Số điện thoại', typeName: 'phones' }
    ]
  },

  paidError: undefined
};

function invoiceReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    case invoiceAction.getInvoices.REQUEST: {
      return {
        ...state,
        invoices: {
          ...state.invoices,
          loading: true,
          error: undefined
        }
      };
    }

    case invoiceAction.getInvoices.SUCCESS: {
      let { items, total, has_next } = response;
      addIndex(items, parseInt(p.offset));
      return {
        ...state,
        invoices: {
          items: items,
          total: total,
          loading: false,
          hasNext: has_next,
          error: undefined
        }
      };
    }

    case invoiceAction.getInvoices.FAILURE: {
      return {
        ...state,
        invoices: {
          error: error
        }
      };
    }

    case invoiceAction.getInvoiceById.REQUEST: {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          loading: true,
          error: undefined
        },
        paidError: undefined
      };
    }

    case invoiceAction.getInvoiceById.SUCCESS: {
      return {
        ...state,
        invoice: {
          ...response,
          loading: false,
          error: undefined
        },
        paidError: undefined
      };
    }

    case invoiceAction.getInvoiceById.FAILURE: {
      return {
        ...state,
        invoice: {
          loading: false,
          error: error
        },
        paidError: undefined
      };
    }

    case invoiceAction.paidInvoice.REQUEST: {
      return {
        ...state,
        paidError: undefined
      };
    }

    case invoiceAction.paidInvoice.SUCCESS: {
      return {
        ...state,
        paidError: undefined
      };
    }

    case invoiceAction.paidInvoice.FAILURE: {
      return {
        ...state,
        paidError: error
      };
    }
    default:
      return state;
  }
}

export default invoiceReducer;
