import { agentAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

export const initialState = {
  isFirstLoad: true,

  loading: false,
  message: { type: null, content: null },

  getAgents: {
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
    user: undefined,
    message: { ...DEFAULT_MSG }
  }
};

function agentReducer(state = initialState, action) {
  let resp = action.response || {};
  let p = action.p || {};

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
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error.message
          }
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

    default:
      return state;
  }
}

export default agentReducer;
