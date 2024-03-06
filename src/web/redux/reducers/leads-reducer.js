import { leadsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  lead: {},
  fetchLeadSuccess: false,
  leads: [],
  statusLead: [],
  sourceLead: [],
  total: 0,
  updatedStatusSuccess: false,
  statusStatistics: {
    resultsStatusStatistics: [],
    totalStatusStatistics: 0,
    messageStatusStatistics: { ...DEFAULT_MSG }
  },
  lockLeadSuccess: false,
  transferLeadSuccess: false,
  leadsManage: [],
  totalLeadsManage: 0,
  resultTransfer: [],
  leadByPhone: {},
  getSuccess: false,
  loading: false,
  message: { ...DEFAULT_MSG },
  leadAddBySale: {
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  selfAssignedSuccess: false,
  deleteSelfAssignedSuccess: false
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
        lead: {},
        fetchLeadSuccess: false,
        message: { ...DEFAULT_MSG }
      };
    }

    case leadsAction.getLead.SUCCESS: {
      return {
        ...state,
        lead: { ...response },
        fetchLeadSuccess: true,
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

    //GET (statusStatistics)
    case leadsAction.getStatusStatistics.REQUEST:
      return {
        ...state,
        statusStatistics: {
          ...state.statusStatistics,
          resultsStatusStatistics: [],
          messageStatusStatistics: { ...DEFAULT_MSG }
        }
      };

    case leadsAction.getStatusStatistics.SUCCESS: {
      const { items, total } = response;
      return {
        ...state,
        statusStatistics: {
          resultsStatusStatistics: items,
          totalStatusStatistics: total
        }
      };
    }

    case leadsAction.getStatusStatistics.FAILURE:
      return {
        ...state,
        statusStatistics: {
          ...state.statusStatistics,
          messageStatusStatistics: {
            type: MSG_TYPES.ERROR,
            content: error?.message
          }
        }
      };

    //POST (lockLead)
    case leadsAction.postLockLead.REQUEST:
      return {
        ...state,
        loading: true,
        lockLeadSuccess: false,
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.postLockLead.SUCCESS:
      return {
        ...state,
        loading: false,
        lockLeadSuccess: true,
        message: { type: MSG_TYPES.SUCCESS, content: response?.message }
      };

    case leadsAction.postLockLead.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //POST (transferLead)
    case leadsAction.postTransferLead.REQUEST:
      return {
        ...state,
        loading: true,
        transferLeadSuccess: false,
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.postTransferLead.SUCCESS:
      return {
        ...state,
        loading: false,
        transferLeadSuccess: true,
        resultTransfer: response,
        message: { type: MSG_TYPES.SUCCESS, content: response?.message }
      };

    case leadsAction.postTransferLead.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //GET (leadsManage)
    case leadsAction.getLeadsManage.REQUEST:
      return {
        ...state,
        loading: true,
        leadsManage: [],
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.getLeadsManage.SUCCESS: {
      const { items } = response;
      const leadsManageList = items.map((leadManage, index) => ({
        ...leadManage,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        loading: false,
        leadsManage: leadsManageList
      };
    }

    case leadsAction.getLeadsManage.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    //GET (totalLeadsManage)
    case leadsAction.getTotalLeadsManage.REQUEST:
      return {
        ...state
      };

    case leadsAction.getTotalLeadsManage.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        totalLeadsManage: total
      };
    }

    case leadsAction.getTotalLeadsManage.FAILURE:
      return {
        ...state
      };

    //GET (leadByPhone)
    case leadsAction.getLeadByPhone.REQUEST:
      return {
        ...state,
        loading: true,
        message: { ...DEFAULT_MSG },
        leadByPhone: {},
        getSuccess: false
      };

    case leadsAction.getLeadByPhone.SUCCESS:
      return {
        ...state,
        loading: false,
        leadByPhone: response,
        getSuccess: true
      };

    case leadsAction.getLeadByPhone.FAILURE:
      return {
        ...state,
        loading: false,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    case leadsAction.click2call.REQUEST:
      return {
        ...state,
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.click2call.SUCCESS:
      return {
        ...state,
        message: { type: MSG_TYPES.SUCCESS, content: response?.message }
      };

    case leadsAction.click2call.FAILURE:
      return {
        ...state,
        message: { type: MSG_TYPES.ERROR, content: error?.message }
      };

    case leadsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    case leadsAction.CLEAN_GET_LEAD:
      return {
        ...state,
        loading: false,
        lead: {},
        message: { ...DEFAULT_MSG }
      };

    // POST (addLeadBySale)
    case leadsAction.addLeadBySale.REQUEST: {
      return {
        ...state,
        leadAddBySale: {
          message: { ...DEFAULT_MSG },
          loading: true
        }
      };
    }

    case leadsAction.addLeadBySale.SUCCESS: {
      return {
        ...state,
        leadAddBySale: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    }

    case leadsAction.addLeadBySale.FAILURE:
      return {
        ...state,
        leadAddBySale: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    case leadsAction.CLEAN_ADD_LEAD_BY_SALE:
      return {
        ...state,
        leadAddBySale: {
          ...state.leadAddBySale,
          message: { ...DEFAULT_MSG }
        }
      };

    // PUT (selfAssignedlead).
    case leadsAction.selfAssignedLead.REQUEST: {
      return {
        ...state,
        selfAssignedSuccess: false,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case leadsAction.selfAssignedLead.SUCCESS: {
      return {
        ...state,
        selfAssignedSuccess: true,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case leadsAction.selfAssignedLead.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    // DELETE (deleteSelfAssignedlead).
    case leadsAction.deleteSelfAssignedLead.REQUEST: {
      return {
        ...state,
        deleteSelfAssignedSuccess: false,
        loading: true,
        message: { ...DEFAULT_MSG }
      };
    }

    case leadsAction.deleteSelfAssignedLead.SUCCESS: {
      return {
        ...state,
        deleteSelfAssignedSuccess: true,
        loading: false,
        message: { type: MSG_TYPES.SUCCESS, content: response.message }
      };
    }

    case leadsAction.deleteSelfAssignedLead.FAILURE: {
      return {
        ...state,
        loading: false,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };
    }

    default:
      return state;
  }
}
