import { DEFAULT_MSG, MSG_TYPES } from 'utils';
import { userSegmentsAction as seg } from 'redux/actions';

export const initialState = {
  // list page (development)
  segments: { data: [], meta: {} },
  filters: {},
  loading: false,
  message: { ...DEFAULT_MSG },
  // detail page (current branch)
  getDetail: { loading: false, detail: null },
  getSegmentHistory: { loading: false, data: [] },
  getTickets: { loading: false, data: [] },
  createTicket: { loading: false, message: { ...DEFAULT_MSG } },
  deleteTicket: { loading: false, message: { ...DEFAULT_MSG } },
  getTicketsConfigures: { loading: false, data: [] }
};

export default function userSegmentsReducer(state = initialState, action) {
  let { response, type, error } = action;
  let p = action.p;
  const resp = response || {};
  const err = error || { message: 'Co loi xay ra' };

  switch (type) {
    // ── List ─────────────────────────────────────────────────────────────────
    case seg.getUserSegments.REQUEST:
      return {
        ...state,
        loading: true,
        segments: [],
        message: { ...DEFAULT_MSG }
      };

    case seg.getUserSegments.SUCCESS: {
      const { data } = response;
      const dataList = data.map((data, index) => ({
        ...data,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        segments: { ...response, data: dataList }
      };
    }

    case seg.getUserSegments.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    case seg.getUserSegmentsFilters.REQUEST:
      return { ...state, filters: {} };

    case seg.getUserSegmentsFilters.SUCCESS:
      return { ...state, loading: false, filters: { ...response.data } };

    case seg.getUserSegmentsFilters.FAILURE:
      return { ...state, loading: false };

    // ── Detail ───────────────────────────────────────────────────────────────
    case seg.getDetail.REQUEST:
      return { ...state, getDetail: { loading: true, detail: null } };
    case seg.getDetail.SUCCESS:
      return { ...state, getDetail: { loading: false, detail: resp } };
    case seg.getDetail.FAILURE:
      return { ...state, getDetail: { loading: false, detail: null } };

    case seg.getSegmentHistory.REQUEST:
      return { ...state, getSegmentHistory: { loading: true, data: [] } };
    case seg.getSegmentHistory.SUCCESS:
      return {
        ...state,
        getSegmentHistory: { loading: false, data: resp.data || [] }
      };
    case seg.getSegmentHistory.FAILURE:
      return { ...state, getSegmentHistory: { loading: false, data: [] } };

    case seg.getTickets.REQUEST:
      return { ...state, getTickets: { loading: true, data: [] } };
    case seg.getTickets.SUCCESS:
      return {
        ...state,
        getTickets: { loading: false, data: resp.data || [] }
      };
    case seg.getTickets.FAILURE:
      return { ...state, getTickets: { loading: false, data: [] } };

    case seg.createTicket.REQUEST:
      return {
        ...state,
        createTicket: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case seg.createTicket.SUCCESS:
      return {
        ...state,
        createTicket: {
          loading: false,
          message: {
            type: resp.code === 'success' ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR,
            content: resp.message || 'Tao ticket thanh cong'
          }
        }
      };
    case seg.createTicket.FAILURE:
      return {
        ...state,
        createTicket: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: err.message }
        }
      };
    case seg.CLEAN_CREATE_TICKET:
      return {
        ...state,
        createTicket: { loading: false, message: { ...DEFAULT_MSG } }
      };

    case seg.deleteTicket.REQUEST:
      return {
        ...state,
        deleteTicket: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case seg.deleteTicket.SUCCESS:
      return {
        ...state,
        deleteTicket: {
          loading: false,
          message: {
            type: resp.code === 'success' ? MSG_TYPES.SUCCESS : MSG_TYPES.ERROR,
            content: resp.message || 'Xoa ticket thanh cong'
          }
        }
      };
    case seg.deleteTicket.FAILURE:
      return {
        ...state,
        deleteTicket: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: err.message }
        }
      };
    case seg.CLEAN_DELETE_TICKET:
      return {
        ...state,
        deleteTicket: { loading: false, message: { ...DEFAULT_MSG } }
      };

    case seg.getTicketsConfigures.REQUEST:
      return { ...state, getTicketsConfigures: { loading: true, data: [] } };
    case seg.getTicketsConfigures.SUCCESS:
      return {
        ...state,
        getTicketsConfigures: { loading: false, data: resp || [] }
      };
    case seg.getTicketsConfigures.FAILURE:
      return { ...state, getTicketsConfigures: { loading: false, data: [] } };
    default:
      return state;
  }
}
