import { postingFlowAction } from 'redux/actions';
import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';

const initialState = {
  getPostingFlows: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    postingFlows: []
  },
  deletePostingFlow: { ...DEFAULT_MSG },
  getPostingFlow: {
    postingFlow: undefined,
    message: { ...DEFAULT_MSG }
  },
  /** Item chung cho add/modify. */
  modifyPostingFlow: {
    loading: false,
    message: { ...DEFAULT_MSG }
  }
};

export default function postingFlowReducer(state = initialState, action) {
  const resp = action.response || {};
  const p = action.p;

  switch (action.type) {
    // Clear messages.
    case postingFlowAction.CLEAR_GET_POSTING_FLOWS_MESSAGE:
      return {
        ...state,
        getPostingFlows: {
          ...state.getPostingFlows,
          message: { ...DEFAULT_MSG }
        }
      };
    case postingFlowAction.CLEAR_DELETE_POSTING_FLOW_MESSAGE:
      return {
        ...state,
        deletePostingFlow: { ...DEFAULT_MSG }
      };
    case postingFlowAction.CLEAR_GET_POSTING_FLOW_MESSAGE:
      return {
        ...state,
        getPostingFlow: { message: { ...DEFAULT_MSG } }
      };
    case postingFlowAction.CLEAR_MODIFY_POSTING_FLOW_MESSAGE:
      return {
        ...state,
        modifyPostingFlow: {
          ...state.modifyPostingFlow,
          message: { ...DEFAULT_MSG }
        }
      };

    // Clear get posting-flow (1 item, list).
    case postingFlowAction.CLEAR_POSTING_FLOW:
      return {
        ...state,
        getPostingFlow: { postingFlow: undefined, message: { ...DEFAULT_MSG } }
      };
    case postingFlowAction.CLEAR_ALL_GET_POSTING_FLOWS:
      return {
        ...state,
        getPostingFlows: {
          loading: false,
          pageCount: 0,
          postingFlows: [],
          message: { ...DEFAULT_MSG }
        }
      };

    // Get posting flows.
    case postingFlowAction.getPostingFlows.REQUEST:
      return {
        ...state,
        getPostingFlows: {
          loading: true,
          total: 0,
          postingFlows: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case postingFlowAction.getPostingFlows.SUCCESS:
      // Add 'index' property.
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const postingFlows = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getPostingFlows: {
          ...state.getPostingFlows,
          loading: false,
          pageCount: pageInfo.pageCount,
          postingFlows,
          total
        }
      };

    case postingFlowAction.getPostingFlows.FAILURE:
      return {
        ...state,
        getPostingFlows: {
          ...state.getPostingFlows,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    // Delete posting flow.
    case postingFlowAction.deletePostingFlow.REQUEST:
      return { ...state, deletePostingFlow: { ...DEFAULT_MSG } };

    case postingFlowAction.deletePostingFlow.SUCCESS:
      return {
        ...state,
        deletePostingFlow: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };

    case postingFlowAction.deletePostingFlow.FAILURE:
      return {
        ...state,
        deletePostingFlow: {
          type: MSG_TYPES.ERROR,
          content: action.error?.message
        }
      };

    // Get posting flow.
    case postingFlowAction.getPostingFlow.REQUEST:
      return {
        ...state,
        getPostingFlow: {
          postingFlow: undefined,
          message: { ...DEFAULT_MSG }
        }
      };

    case postingFlowAction.getPostingFlow.SUCCESS:
      return {
        ...state,
        getPostingFlow: {
          ...state.getPostingFlow,
          postingFlow: resp
        }
      };

    case postingFlowAction.getPostingFlow.FAILURE:
      return {
        ...state,
        getPostingFlow: {
          ...state.getPostingFlow,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Modify posting flow (Add/Update).
    case postingFlowAction.addPostingFlow.REQUEST:
    case postingFlowAction.updatePostingFlow.REQUEST:
      return {
        ...state,
        modifyPostingFlow: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };

    case postingFlowAction.addPostingFlow.SUCCESS:
    case postingFlowAction.updatePostingFlow.SUCCESS:
      return {
        ...state,
        modifyPostingFlow: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };

    case postingFlowAction.addPostingFlow.FAILURE:
    case postingFlowAction.updatePostingFlow.FAILURE:
      return {
        ...state,
        modifyPostingFlow: {
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    default:
      return state;
  }
}
