import { addIndex, getPageInfo, MSG_TYPES } from 'utils';
import { invoiceAction } from 'redux/actions/invoice-action';
import { resources } from 'resources';

export const initialState = {
  isFirstLoad: true,
  defaultLimit: 20,

  invoices: {
    items: [],
    total: 0,
    loading: false,
    message: {
      type: null,
      content: null
    },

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
    is_paid: false,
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
    message: {
      type: null,
      content: null
    }
  },
  invoiceDetails: {
    details: [
      { id: 1, name: 'Mã hóa đơn', typeName: 'code', displayNormal: true },
      { id: 2, name: 'Mã tin', typeName: 'classified_id', displayNormal: true },
      {
        id: 3,
        name: 'Chiết khấu',
        typeName: 'discount_amount',
        displayNormal: false,
        isMoney: true
      },
      {
        id: 4,
        name: 'Mã giảm giá',
        typeName: 'coupon_code',
        displayNormal: true
      },
      {
        id: 5,
        name: 'Số tiền giảm giá',
        typeName: 'coupon_amount',
        displayNormal: false,
        isMoney: true
      },
      {
        id: 6,
        name: 'Số tiền',
        typeName: 'amount',
        displayNormal: false,
        isMoney: true
      },
      { id: 7, name: 'Trạng thái', typeName: 'is_paid', displayNormal: false },
      {
        id: 8,
        name: 'Cổng thanh toán',
        typeName: 'paygate_id',
        displayNormal: false
      },
      {
        id: 9,
        name: 'Mã giao dịch',
        typeName: 'tran_code',
        displayNormal: true
      },
      {
        id: 10,
        name: 'NVCS',
        typeName: 'manage_name',
        displayNormal: true
      },
      { id: 11, name: 'Ngày tạo', typeName: 'created', displayNormal: false },
      { id: 12, name: 'Tạo bởi', typeName: 'created_by', displayNormal: true },
      {
        id: 13,
        name: 'Diễn giải',
        typeName: 'description',
        displayNormal: true
      }
    ],
    service: [
      { id: 14, name: 'Dịch vụ', typeName: 'service_name' },
      { id: 15, name: 'Số ngày', typeName: 'quantity' },
      { id: 16, name: 'Ngày bắt đầu dịch vụ', typeName: 'service_date' }
    ],
    customerInfo: [
      { id: 17, name: 'Mã tài khoản', typeName: 'user_id' },
      { id: 18, name: 'Họ và tên', typeName: 'user_name' },
      { id: 19, name: 'Số điện thoại', typeName: 'phones' }
    ]
  },

  paidInvoice: {
    loading: false,
    message: {
      type: null,
      content: null
    },
    refesh: false
  },
  paidError: undefined,

  getLatestInvoices: []
};

function invoiceReducer(state = initialState, action) {
  let { type, error, response, p } = action;

  switch (type) {
    case invoiceAction.getInvoices.REQUEST: {
      return {
        ...state,
        invoices: {
          ...initialState.invoices,
          loading: true,
          message: null
        }
      };
    }

    case invoiceAction.getInvoices.SUCCESS: {
      let { items, total } = response;
      return {
        ...state,
        invoices: {
          items: items,
          total: total,
          loading: false,
          message: null
        }
      };
    }

    case invoiceAction.getInvoices.FAILURE: {
      return {
        ...state,
        invoices: {
          ...initialState.invoices,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    case invoiceAction.getInvoiceById.REQUEST: {
      return {
        ...state,
        invoice: {
          ...initialState.invoice,
          loading: true,
          message: null
        },
        phones: []
      };
    }

    case invoiceAction.getInvoiceById.SUCCESS: {
      return {
        ...state,
        invoice: {
          ...response,
          loading: false,
          message: null
        }
      };
    }

    case invoiceAction.getInvoiceById.FAILURE: {
      return {
        ...state,
        invoice: {
          ...initialState.invoice,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        },
        phones: []
      };
    }

    case invoiceAction.paidInvoice.REQUEST: {
      return {
        ...state,
        paidInvoice: {
          ...initialState.paidInvoice,
          loading: true,
          message: null
        }
      };
    }

    case invoiceAction.paidInvoice.SUCCESS: {
      return {
        ...state,
        paidInvoice: {
          ...initialState.paidInvoice,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: resources.common.updateSuccess
          },
          refesh: true
        }
      };
    }

    case invoiceAction.paidInvoice.FAILURE: {
      return {
        ...state,
        paidInvoice: {
          ...initialState.paidInvoice,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          },
          refesh: false
        }
      };
    }

    case invoiceAction.getLatestInvoices.REQUEST:
      return {
        ...state,
        getLatestInvoices: []
      };

    case invoiceAction.getLatestInvoices.SUCCESS:
      return {
        ...state,
        getLatestInvoices: response
      };

    case invoiceAction.getLatestInvoices.FAILURE:
      return {
        ...state
      };

    case invoiceAction.CLEAN_MESSAGE: {
      return {
        ...state,
        invoice: {
          ...state.invoice,
          message: null
        },
        invoices: {
          ...state.invoices,
          message: null
        },
        paidInvoice: {
          ...state.paidInvoice,
          message: null
        }
      };
    }
    default:
      return state;
  }
}

export default invoiceReducer;
