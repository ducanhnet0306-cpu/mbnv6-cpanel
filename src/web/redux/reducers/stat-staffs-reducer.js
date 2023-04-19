import { statStaffsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  statStaffs: [],
  statisticStatStaffs: [],
  statisticTotal: {},
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function statStaffsReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    // GET statStaffs
    case statStaffsAction.getStatStaffs.REQUEST:
      return {
        ...state,
        loading: true,
        statStaffs: [],
        message: { ...DEFAULT_MSG }
      };

    case statStaffsAction.getStatStaffs.SUCCESS:
      return {
        ...state,
        loading: false,
        statStaffs: response
      };

    case statStaffsAction.getStatStaffs.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case statStaffsAction.getStatisticStatStaffs.REQUEST:
      return {
        ...state,
        loading: true,
        statisticStatStaffs: [],
        message: { ...DEFAULT_MSG }
      };

    case statStaffsAction.getStatisticStatStaffs.SUCCESS:
      const { details } = response;
      return {
        ...state,
        loading: false,
        statisticStatStaffs: details
      };

    case statStaffsAction.getStatisticStatStaffs.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case statStaffsAction.getTotalStatisticStatStaffs.REQUEST:
      return {
        ...state,
        statisticTotal: {},
        message: { ...DEFAULT_MSG }
      };

    case statStaffsAction.getTotalStatisticStatStaffs.SUCCESS:
      let { list_total } = response;
      return {
        ...state,
        statisticTotal: list_total
      };

    case statStaffsAction.getTotalStatisticStatStaffs.FAILURE:
      return {
        ...state
      };

    // CLEAN message
    case statStaffsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
