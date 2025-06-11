import { templateAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const initialState = {
  getTemplates: { templates: [], loading: false, message: { ...DEFAULT_MSG } },
  deleteTemplate: { loading: false, message: { ...DEFAULT_MSG } },
  getTemplate: { loading: false, template: null, message: { ...DEFAULT_MSG } },
  modifyTemplate: { loading: false, message: { ...DEFAULT_MSG } },
  getTotalTemplates: { total: 0, loading: false }
};

function templateReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // Get list.
    case templateAction.getTemplates.REQUEST:
      return {
        ...state,
        getTemplates: {
          loading: true,
          templates: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case templateAction.getTemplates.SUCCESS: {
      const { items } = response;
      const results = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getTemplates: {
          ...state.getTemplates,
          loading: false,
          templates: results
        }
      };
    }

    case templateAction.getTemplates.FAILURE:
      return {
        ...state,
        getTemplates: {
          ...state.getTemplates,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Delete.
    case templateAction.deleteTemplate.REQUEST:
      return {
        ...state,
        deleteTemplate: { loading: true, message: { ...DEFAULT_MSG } }
      };

    case templateAction.deleteTemplate.SUCCESS:
      return {
        ...state,
        deleteTemplate: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };

    case templateAction.deleteTemplate.FAILURE:
      return {
        ...state,
        deleteTemplate: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Get template.
    case templateAction.getTemplate.REQUEST:
      return {
        ...state,
        getTemplate: {
          loading: true,
          template: null,
          message: { ...DEFAULT_MSG }
        }
      };

    case templateAction.getTemplate.SUCCESS:
      return {
        ...state,
        getTemplate: {
          ...state.getTemplate,
          loading: false,
          template: response
        }
      };

    case templateAction.getTemplate.FAILURE:
      return {
        ...state,
        getTemplate: {
          ...state.getTemplate,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Modify (Add/Update).
    case templateAction.addTemplate.REQUEST:
    case templateAction.editTemplate.REQUEST:
      return {
        ...state,
        modifyTemplate: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case templateAction.addTemplate.SUCCESS:
      return {
        ...state,
        modifyTemplate: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case templateAction.editTemplate.SUCCESS:
      return {
        ...state,
        modifyTemplate: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case templateAction.addTemplate.FAILURE:
    case templateAction.editTemplate.FAILURE:
      return {
        ...state,
        modifyTemplate: {
          ...state.modifyTemplate,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // GetTotalTemplates.
    case templateAction.getTotalTemplates.REQUEST: {
      return {
        ...state,
        getTotalTemplates: {
          ...state.getTotalTemplates
        },
        loading: true
      };
    }

    case templateAction.getTotalTemplates.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        getTotalTemplates: {
          ...state.getTotalTemplates,
          total: total
        },
        loading: false
      };
    }

    case templateAction.getTotalTemplates.FAILURE: {
      return {
        ...state,
        loading: false
      };
    }

    case templateAction.CLEAR_GET_LIST:
      return {
        ...state,
        getTemplates: {
          loading: false,
          templates: [],
          message: { ...DEFAULT_MSG }
        },
        deleteTemplate: { loading: false, message: { ...DEFAULT_MSG } }
      };

    case templateAction.CLEAR_MODIFY:
      return {
        ...state,
        getTemplate: {
          loading: false,
          template: null,
          message: { ...DEFAULT_MSG }
        },
        modifyTemplate: { loading: false, message: { ...DEFAULT_MSG } }
      };

    default:
      return state;
  }
}

export default templateReducer;
