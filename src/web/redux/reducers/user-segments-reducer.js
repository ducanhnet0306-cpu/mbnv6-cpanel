import { userSegmentsAction } from 'redux/actions/user-segments-action';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  segments: {
    data: [],
    meta: {}
  },
  filters: {},
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function userSegmentsReducer(state = initialState, action) {
  let { response, type, error } = action;
  let p = action.p;
  switch (type) {
    case userSegmentsAction.getUserSegments.REQUEST:
      return {
        ...state,
        loading: true,
        segments: [],
        message: { ...DEFAULT_MSG }
      };

    case userSegmentsAction.getUserSegments.SUCCESS:
      const { items } = response;
      const dataList = items.data.map((data, index) => ({
        ...data,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        segments: { ...response, data: dataList }
      };

    case userSegmentsAction.getUserSegments.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case userSegmentsAction.getUserSegmentsFilters.REQUEST:
      return {
        ...state,
        filters: {}
      };

    case userSegmentsAction.getUserSegmentsFilters.SUCCESS:
      return {
        ...state,
        loading: false,
        filters: { ...response.items.data }
      };

    case userSegmentsAction.getUserSegmentsFilters.FAILURE:
      return {
        ...state,
        loading: false
      };

    default:
      return state;
  }
}
