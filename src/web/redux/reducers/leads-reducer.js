import { leadsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  lead: {},
  leads: [],
  statusLead: [],
  sourceLead: [],
  total: 0,
  updatedStatusSuccess: false,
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

    // GET (lead).
    case leadsAction.getLead.REQUEST: {
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case leadsAction.getLead.SUCCESS: {
      return {
        ...state,
        lead: { ...response },
        loading: false
      };
    }

    case leadsAction.getLead.FAILURE: {
      return {
        ...initialState,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // PUT (lead).
    case leadsAction.editStatusLead.REQUEST: {
      return {
        ...state,
        loading: true,
        updatedStatusSuccess: false,
        message: { ...DEFAULT_MSG }
      };
    }

    case leadsAction.editStatusLead.SUCCESS: {
      return {
        ...state,
        loading: false,
        updatedStatusSuccess: true,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case leadsAction.editStatusLead.FAILURE: {
      return {
        ...state,
        loading: false,
        updatedStatusSuccess: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    //GET (statusLead).
    case leadsAction.getStatusLead.REQUEST:
      return {
        ...state,
        loading: true,
        statusLead: [],
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.getStatusLead.SUCCESS:
      return {
        ...state,
        statusLead: response,
        loading: false
      };

    case leadsAction.getStatusLead.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    //GET (sourceLead).
    case leadsAction.getSourceLead.REQUEST:
      return {
        ...state,
        loading: true,
        sourceLead: [],
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.getSourceLead.SUCCESS:
      return {
        ...state,
        sourceLead: response,
        loading: false
      };

    case leadsAction.getSourceLead.FAILURE:
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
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
