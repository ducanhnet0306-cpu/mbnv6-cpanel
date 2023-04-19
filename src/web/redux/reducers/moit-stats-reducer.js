import { moitStatsAction } from 'redux/actions/moit-stats';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  result: {},
  total: 0,
  moitStats: [],
  loading: false,
  onDeleteSuccess: false,
  message: {
    ...DEFAULT_MSG
  }
};

export default function moitStatsReducer(state = initialState, action) {
  let { response, type, error } = action;

  switch (type) {
    // GET moitStats
    case moitStatsAction.getMoitStats.REQUEST:
      return {
        ...state,
        loading: true,
        moitStats: [],
        message: { ...DEFAULT_MSG }
      };

    case moitStatsAction.getMoitStats.SUCCESS:
      const { items } = response;
      return {
        ...state,
        moitStats: items,
        loading: false
      };

    case moitStatsAction.getMoitStats.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        },
        loading: false
      };

    // GET detail moitStats
    case moitStatsAction.getMoitStatsDetail.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case moitStatsAction.getMoitStatsDetail.SUCCESS:
      return {
        ...state,
        loading: false,
        result: { ...response }
      };

    case moitStatsAction.getMoitStatsDetail.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // GET total moitStats
    case moitStatsAction.getTotalMoitStats.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case moitStatsAction.getTotalMoitStats.SUCCESS:
      const { total } = response;
      return {
        ...state,
        loading: false,
        total: total
      };

    case moitStatsAction.getTotalMoitStats.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // CREATE moitStats
    case moitStatsAction.createMoitStats.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };

    case moitStatsAction.createMoitStats.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case moitStatsAction.createMoitStats.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // UPDATE moitStats
    case moitStatsAction.updateMoitStats.REQUEST:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };

    case moitStatsAction.updateMoitStats.SUCCESS:
      return {
        ...state,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };

    case moitStatsAction.updateMoitStats.FAILURE:
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // DELETE moitStats
    case moitStatsAction.deleteMoitStats.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        onDeleteSuccess: false
      };

    case moitStatsAction.deleteMoitStats.SUCCESS:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message },
        onDeleteSuccess: true
      };

    case moitStatsAction.deleteMoitStats.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    // Clean message
    case moitStatsAction.CLEAR_ALL_GET_MOIT_STATS:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
