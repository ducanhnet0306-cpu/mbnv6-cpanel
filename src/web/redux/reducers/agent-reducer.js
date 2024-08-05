import { agentAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  getStatisticCommissionListing: { ...apiState },
  getStatisticCommissionType: { ...apiState },

  isFirstLoad: true,

  loading: false,
  message: { type: null, content: null },

  getAgents: {
    total: 0,
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    agentItems: []
  },

  deleteAgent: { ...DEFAULT_MSG },
  getAgent: {
    agent: undefined,
    message: { ...DEFAULT_MSG }
  },

  updateAgent: {
    loading: false,
    message: { type: null, content: null }
  },

  reviewAgent: {
    loading: false,
    message: { type: null, content: null }
  },

  getAgentSelfChilds: {
    loading: false,
    total: 0,
    message: { type: null, content: null },
    pageCount: 0,
    Items: []
  },

  addInvitation: {
    loading: false,
    message: { type: null, content: null }
  },

  addAgent: {
    loading: false,
    message: { type: null, content: null }
  },

  getCommissionTypes: {
    commissionTypes: [],
    message: { ...DEFAULT_MSG }
  },

  updateCommission: {
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  getByPhone: {
    loading: false,
    isErrorCheckPhone: false,
    user: undefined,
    message: { ...DEFAULT_MSG }
  },

  getStatisticMember: {
    statisticMember: {},
    message: { ...DEFAULT_MSG }
  },

  getStatisticTransaction: {
    message: { ...DEFAULT_MSG },
    statisticTransaction: []
  },

  getStatisticCommission: {
    message: { ...DEFAULT_MSG },
    statisticCommission: {}
  },

  getStatisticInvoice: {
    message: { ...DEFAULT_MSG },
    statisticInvoice: {}
  },

  getStatisticPosting: {
    message: { ...DEFAULT_MSG },
    statisticPosting: []
  },

  getCommission: {
    message: { ...DEFAULT_MSG },
    commission: {}
  }
};

function agentReducer(state = initialState, action) {
  let resp = action.response || {};
  let p = action.p || {};

  let { type, response, error } = action;

  switch (action.type) {
    // GET: ALL
    case agentAction.getAgents.REQUEST:
      return {
        ...state,
        getAgents: {
          loading: true,
          total: 0,
          agentItems: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getAgents.SUCCESS:
      // Add 'index' property.
      const { total, agents } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const agentItems = agents.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getAgents: {
          ...state.getAgents,
          total: total,
          loading: false,
          pageCount: pageInfo.pageCount,
          agentItems
        }
      };

    case agentAction.getAgents.FAILURE:
      return {
        ...state,
        getAgents: {
          ...state.getAgents,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    case agentAction.deleteAgent.REQUEST:
      return {
        ...state,
        deleteAgent: {
          ...DEFAULT_MSG
        }
      };

    case agentAction.deleteAgent.SUCCESS:
      return {
        ...state,
        deleteAgent: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };

    case agentAction.deleteAgent.FAILURE:
      return {
        ...state,
        deleteAgent: {
          type: MSG_TYPES.ERROR,
          content: action.error?.message
        }
      };

    // Get Agent.
    case agentAction.getAgent.REQUEST:
      return {
        ...state,
        getAgent: {
          agent: undefined,
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getAgent.SUCCESS:
      return {
        ...state,
        getAgent: {
          ...state.getAgent,
          agent: resp
        }
      };

    case agentAction.getAgent.FAILURE:
      return {
        ...state,
        getAgent: {
          ...state.getAgent,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Update Agent.
    case agentAction.updateAgent.REQUEST:
      return {
        ...state,
        updateAgent: {
          loading: true,
          message: { type: null, content: null }
        }
      };

    case agentAction.updateAgent.SUCCESS:
      return {
        ...state,
        updateAgent: {
          ...state.updateAgent,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case agentAction.updateAgent.FAILURE:
      return {
        ...state,
        updateAgent: {
          ...state.updateAgent,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Update Agent.
    case agentAction.reviewAgent.REQUEST:
      return {
        ...state,
        reviewAgent: {
          loading: true,
          message: { type: null, content: null }
        }
      };

    case agentAction.reviewAgent.SUCCESS:
      return {
        ...state,
        reviewAgent: {
          ...state.reviewAgent,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case agentAction.reviewAgent.FAILURE:
      return {
        ...state,
        reviewAgent: {
          ...state.reviewAgent,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // GET: ALL Self Childs
    case agentAction.getAgentSelfChilds.REQUEST:
      return {
        ...state,
        getAgentSelfChilds: {
          loading: true,
          total: 0,
          Items: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getAgentSelfChilds.SUCCESS:
      // Add 'index' property.
      const { total: sum, items } = resp;
      const pageInfos = getPageInfo(p.offset, p.limit, sum);
      const Items = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getAgentSelfChilds: {
          ...state.getAgentSelfChilds,
          loading: false,
          pageCount: pageInfos.pageCount,
          total: sum,
          Items,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case agentAction.getAgentSelfChilds.FAILURE:
      return {
        ...state,
        getAgentSelfChilds: {
          ...state.getAgentSelfChilds,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    case agentAction.addInvitation.REQUEST:
      return {
        ...state,
        addInvitation: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.addInvitation.SUCCESS:
      return {
        ...state,
        addInvitation: {
          ...state.addInvitation,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case agentAction.addInvitation.FAILURE:
      return {
        ...state,
        addInvitation: {
          ...state.addInvitation,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    // Get Commission Types.
    case agentAction.getCommissionTypes.REQUEST:
      return {
        ...state,
        getCommissionTypes: {
          commissionTypes: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case agentAction.getCommissionTypes.SUCCESS:
      return {
        ...state,
        getCommissionTypes: {
          ...state.getCommissionTypes,
          commissionTypes: resp
        }
      };

    case agentAction.getCommissionTypes.FAILURE: {
      return {
        ...state,
        getCommissionTypes: {
          ...state.getCommissionTypes,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };
    }

    // UPDATE AGENT COMMISSION.
    case agentAction.updateAgentCommission.REQUEST: {
      return {
        ...state,
        updateCommission: {
          loading: true,
          message: { type: null, content: null }
        }
      };
    }

    case agentAction.updateAgentCommission.SUCCESS:
      return {
        ...state,
        updateCommission: {
          ...state.updateCommission,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case agentAction.updateAgentCommission.FAILURE: {
      return {
        ...state,
        updateCommission: {
          ...state.updateCommission,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };
    }
    // CLEAN MESSAGE
    case agentAction.CLEAR_DELETE_AGENT_MESSAGE:
      return {
        ...state,
        deleteAgent: { ...DEFAULT_MSG }
      };

    case agentAction.CLEAR_GET_AGENTS_MESSAGE: {
      return {
        ...state,
        getAgents: {
          ...state.getAgents,
          message: { type: null, content: null }
        }
      };
    }

    case agentAction.CLEAR_UPDATE_AGENT_MESSAGE: {
      return {
        ...state,
        updateAgent: {
          message: {
            type: null,
            content: null
          }
        }
      };
    }

    case agentAction.CLEAR_GET_AGENT_MESSAGE: {
      return {
        ...state,
        getAgent: {
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case agentAction.CLEAR_REVIEW_AGENT_MESSAGE:
      return {
        ...state,
        reviewAgent: {
          message: {
            type: null,
            content: null
          }
        }
      };

    case agentAction.CLEAR_GET_AGENT_SELF_CHILDS_MESSAGE:
      return {
        ...state,
        getAgentSelfChilds: {
          ...state.getAgentSelfChilds,
          message: { type: null, content: null }
        }
      };

    case agentAction.CLEAR_ADD_INVITATION_MESSAGE:
      return {
        ...state,
        addInvitation: {
          message: { type: null, content: null }
        }
      };

    case agentAction.CLEAR_UPDATE_COMMISSION_MESSAGE:
      return {
        ...state,
        updateCommission: {
          message: { type: null, content: null }
        }
      };

    // add Agent
    case agentAction.addAgent.REQUEST:
      return {
        ...state,
        addAgent: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.addAgent.SUCCESS:
      return {
        ...state,
        addAgent: {
          ...state.addAgent,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case agentAction.addAgent.FAILURE:
      return {
        ...state,
        addAgent: {
          ...state.addAgent,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        }
      };

    //clean
    case agentAction.CLEAR_ALL_ADD_AGENT:
      return {
        ...state,
        addAgent: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    // Get info by phone.
    case agentAction.getByPhone.REQUEST:
      return {
        ...state,
        getByPhone: {
          loading: true,
          user: undefined,
          message: { ...DEFAULT_MSG }
        }
      };
    case agentAction.getByPhone.SUCCESS:
      return {
        ...state,
        getByPhone: {
          ...state.getByPhone,
          isErrorCheckPhone: false,
          loading: false,
          user: resp
        }
      };
    case agentAction.getByPhone.FAILURE:
      return {
        ...state,
        getByPhone: {
          ...state.getByPhone,
          loading: false,
          isErrorCheckPhone: true,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error.message
          }
        }
      };

    //get Statistic Member
    case agentAction.getStatisticMember.REQUEST:
      return {
        ...state,
        getStatisticMember: {
          statisticMember: {},
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getStatisticMember.SUCCESS:
      return {
        ...state,
        getStatisticMember: {
          ...state.getStatisticMember,
          statisticMember: resp
        }
      };

    case agentAction.getStatisticMember.FAILURE:
      return {
        ...state,
        getStatisticMember: {
          ...state.getStatisticMember,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //get Statistic Transaction
    case agentAction.getStatisticTransaction.REQUEST:
      return {
        ...state,
        getStatisticTransaction: {
          statisticTransaction: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getStatisticTransaction.SUCCESS:
      return {
        ...state,
        getStatisticTransaction: {
          ...state.getStatisticTransaction,
          statisticTransaction: resp
        }
      };

    case agentAction.getStatisticTransaction.FAILURE:
      return {
        ...state,
        getStatisticTransaction: {
          ...state.getStatisticTransaction,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //Get Statistic Commission

    case agentAction.getStatisticCommission.REQUEST:
      return {
        ...state,
        getStatisticCommission: {
          statisticCommission: {},
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getStatisticCommission.SUCCESS:
      return {
        ...state,
        getStatisticCommission: {
          ...state.getStatisticCommission,
          statisticCommission: resp
        }
      };

    case agentAction.getStatisticCommission.FAILURE:
      return {
        ...state,
        getStatisticCommission: {
          ...state.getStatisticCommission,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //get Statistic Invoice
    case agentAction.getStatisticInvoice.REQUEST:
      return {
        ...state,
        getStatisticInvoice: {
          statisticInvoice: {},
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getStatisticInvoice.SUCCESS:
      return {
        ...state,
        getStatisticInvoice: {
          ...state.getStatisticInvoice,
          statisticInvoice: resp
        }
      };

    case agentAction.getStatisticInvoice.FAILURE:
      return {
        ...state,
        getStatisticInvoice: {
          ...state.getStatisticInvoice,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //Get Statistic Posting
    case agentAction.getStatisticPosting.REQUEST:
      return {
        ...state,
        getStatisticPosting: {
          statisticPosting: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getStatisticPosting.SUCCESS:
      return {
        ...state,
        getStatisticPosting: {
          ...state.getStatisticPosting,
          statisticPosting: resp
        }
      };

    case agentAction.getStatisticPosting.FAILURE:
      return {
        ...state,
        getStatisticPosting: {
          ...state.getStatisticPosting,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case agentAction.getCommission.REQUEST:
      return {
        ...state,
        getCommission: {
          commission: {},
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.getCommission.SUCCESS:
      return {
        ...state,
        getCommission: {
          ...state.getCommission,
          commission: resp
        }
      };

    case agentAction.getCommission.FAILURE:
      return {
        ...state,
        getCommission: {
          ...state.getCommission,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case agentAction.CLEAR_GET_BY_PHONE:
      return {
        ...state,
        getByPhone: {
          loading: false,
          user: undefined,
          message: { ...DEFAULT_MSG }
        }
      };

    case agentAction.resetState.type: {
      return initialState;
    }

    // getStatisticCommissionListing
    case agentAction.getStatisticCommissionListing.REQUEST: {
      return {
        ...state,
        getStatisticCommissionListing: {
          ...state.getStatisticCommissionListing,
          loading: true
        }
      };
    }

    case agentAction.getStatisticCommissionListing.SUCCESS: {
      if (!p.total_only) {
        let oldResp = { ...state.getStatisticCommissionListing.result };
        delete oldResp.items; // hard-code fields
        response = { ...oldResp, ...response };
      }
      return {
        ...state,
        getStatisticCommissionListing: { ...apiState, result: response }
      };
    }

    case agentAction.getStatisticCommissionListing.FAILURE: {
      return {
        ...state,
        getStatisticCommissionListing: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // getStatisticCommissionType
    case agentAction.getStatisticCommissionType.REQUEST: {
      return {
        ...state,
        getStatisticCommissionType: { ...apiState, loading: true }
      };
    }

    case agentAction.getStatisticCommissionType.SUCCESS: {
      return {
        ...state,
        getStatisticCommissionType: { ...apiState, result: response }
      };
    }

    case agentAction.getStatisticCommissionType.FAILURE: {
      return {
        ...state,
        getStatisticCommissionType: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    case agentAction.CLEAR_GET_AGENT:
      return {
        ...state,
        getAgent: {
          ...initialState.getAgent
        }
      };

    default:
      return state;
  }
}

export default agentReducer;
