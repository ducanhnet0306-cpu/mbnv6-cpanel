import { transAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

export const initialState = {
  fromUser: null,

  toUser: null,

  getUserInfo: { ...apiState },

  trans: null,

  transfer: { ...apiState },

  getTransaction: {
    ...apiState,
    result: null
  },

  getTransactions: {
    ...apiState,
    results: {
      items: [],
      total: 0,
      page: 0,
      pageCount: 0
    }
  },

  getLatestTransaction: []
};

function transReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // getUserByPhone
    case transAction.getUserByPhone.REQUEST: {
      return {
        ...state,
        getUserInfo: { ...apiState, loading: true }
      };
    }

    case transAction.getUserByPhone.SUCCESS: {
      const { typeUser } = p;
      return {
        ...state,
        getUserInfo: { ...apiState, typeUser },
        [typeUser]: response
      };
    }

    case transAction.getUserByPhone.FAILURE: {
      const { typeUser } = p;
      return {
        ...state,
        getUserInfo: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message },
          typeUser
        }
      };
    }

    // transfer
    case transAction.transfer.REQUEST: {
      return {
        ...state,
        transfer: { ...apiState, loading: true },
        trans: null
      };
    }

    case transAction.transfer.SUCCESS: {
      return {
        ...state,
        transfer: { ...apiState },
        trans: response
      };
    }

    case transAction.transfer.FAILURE: {
      return {
        ...state,
        transfer: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        },
        trans: null
      };
    }

    // GET (transaction).
    case transAction.getTransaction.REQUEST: {
      return {
        ...state,
        getTransaction: {
          ...state.getTransaction,
          loading: true
        }
      };
    }

    case transAction.getTransaction.SUCCESS: {
      return {
        ...state,
        getTransaction: {
          ...state.getTransactions,
          loading: false,
          result: response
        }
      };
    }

    case transAction.getTransaction.FAILURE: {
      return {
        ...state,
        getTransaction: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // GET (transactions).
    case transAction.getTransactions.REQUEST: {
      return {
        ...state,
        getTransactions: {
          ...state.getTransactions,
          ...apiState,
          loading: true
        }
      };
    }

    case transAction.getTransactions.SUCCESS: {
      let { items, total } = response;
      let pageInfo = getPageInfo(p.offset, p.limit, total);

      addIndex(items, p.offset);

      return {
        ...state,
        getTransactions: {
          ...state.getTransactions,
          loading: false,
          results: {
            ...response,
            ...pageInfo
          }
        }
      };
    }

    case transAction.getTransactions.FAILURE: {
      return {
        ...state,
        getTransactions: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, content: error.message },
          results: {
            items: [],
            total: 0,
            page: 0,
            pageCount: 0
          }
        }
      };
    }

    case transAction.getLatestTransaction.REQUEST:
      return {
        ...state,
        getLatestTransaction: []
      };

    case transAction.getLatestTransaction.SUCCESS:
      return {
        ...state,
        getLatestTransaction: response
      };

    case transAction.getLatestTransaction.FAILURE:
      return {
        ...state
      };
    // clear message getTransactions
    case transAction.CLEAR_MESSAGE_GET_TRANSACTIONS: {
      return {
        ...state,
        getTransactions: {
          ...state.getTransactions,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    default:
      return state;
  }
}

export default transReducer;
