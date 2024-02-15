import { cdrsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, changeKeyForArray } from 'utils';

export const initialState = {
  callDetailRecords: [],
  loading: false,
  total: 0,
  message: { ...DEFAULT_MSG },
  listOfTypes: {
    directionTypes: [],
    appTypes: [],
    statusTypes: []
  },
  callDetailRecordsByPhone: []
};

function cdrsReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case cdrsAction.getCallDetailRecords.REQUEST:
      return {
        ...state,
        loading: true,
        callDetailRecords: [],
        message: { ...DEFAULT_MSG }
      };
    case cdrsAction.getCallDetailRecords.SUCCESS:
      const { items } = response;
      const list = items.map((cdrList, index) => ({
        ...cdrList,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        callDetailRecords: list
      };
    case cdrsAction.getCallDetailRecords.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    case cdrsAction.getCallDetailRecordsTotal.REQUEST:
      return {
        ...state
      };
    case cdrsAction.getCallDetailRecordsTotal.SUCCESS:
      const { total } = response;
      return {
        ...state,
        loading: false,
        total: total
      };
    case cdrsAction.getCallDetailRecordsTotal.FAILURE:
      return {
        ...state,
        loading: false
      };
    case cdrsAction.CLEAN_MESSAGE: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    case cdrsAction.getListOfTypes.REQUEST: {
      return {
        ...state,
        listOfTypes: {
          directionTypes: [],
          appTypes: [],
          statusTypes: []
        }
      };
    }
    case cdrsAction.getListOfTypes.SUCCESS: {
      return {
        ...state,
        listOfTypes: {
          directionTypes: changeKeyForArray(response?.direction),
          appTypes: changeKeyForArray(response?.app),
          statusTypes: changeKeyForArray(response?.status)
        }
      };
    }
    case cdrsAction.getListOfTypes.FAILURE: {
      return {
        ...state,
        listOfTypes: {
          directionTypes: [],
          appTypes: [],
          statusTypes: []
        }
      };
    }
    case cdrsAction.getCallDetailRecordsByPhone.REQUEST:
      return {
        ...state,
        loading: true,
        callDetailRecordsByPhone: [],
        message: { ...DEFAULT_MSG }
      };
    case cdrsAction.getCallDetailRecordsByPhone.SUCCESS:
      return {
        ...state,
        loading: false,
        callDetailRecordsByPhone: response
      };
    case cdrsAction.getCallDetailRecordsByPhone.FAILURE:
      return {
        ...state,
        loading: false
      };
    default:
      return state;
  }
}

export default cdrsReducer;
