import { callDetailRecordAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  callDetailRecords: [],
  loading: false,
  total: 0,
  message: { ...DEFAULT_MSG }
};

function callDetailRecordReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case callDetailRecordAction.getCallDetailRecords.REQUEST:
      return {
        ...state,
        loading: true,
        callDetailRecords: [],
        message: { ...DEFAULT_MSG }
      };
    case callDetailRecordAction.getCallDetailRecords.SUCCESS:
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
    case callDetailRecordAction.getCallDetailRecords.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    case callDetailRecordAction.getCallDetailRecordsTotal.REQUEST:
      return {
        ...state
      };
    case callDetailRecordAction.getCallDetailRecordsTotal.SUCCESS:
      const { total } = response;
      return {
        ...state,
        loading: false,
        total: total
      };
    case callDetailRecordAction.getCallDetailRecordsTotal.FAILURE:
      return {
        ...state,
        loading: false
      };
    case callDetailRecordAction.CLEAN_MESSAGE: {
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };
    }
    default:
      return state;
  }
}

export default callDetailRecordReducer;
