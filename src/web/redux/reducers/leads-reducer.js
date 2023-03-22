import { leadsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  leads: [],
  total: 0,
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function leadsReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;

  switch (type) {
    case leadsAction.getLeads.REQUEST:
      return {
        ...state,
        loading: true,
        leads: [],
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.getLeads.SUCCESS:
      const { items } = response;
      const leadsList = items.map((leads, index) => ({
        ...leads,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        leads: leadsList
      };

    case leadsAction.getLeads.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    case leadsAction.getTotalLeads.REQUEST:
      return {
        ...state
      };

    case leadsAction.getTotalLeads.SUCCESS:
      const { total } = response;
      return {
        ...state,
        total: total
      };

    case leadsAction.getTotalLeads.FAILURE:
      return {
        ...state
      };

    case leadsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
