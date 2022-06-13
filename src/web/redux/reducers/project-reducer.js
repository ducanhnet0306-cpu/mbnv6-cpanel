import { addIndex, DEFAULT_MSG, MSG_TYPES } from 'utils';
import { projectAction } from 'redux/actions';

const apiState = { loading: false, message: { ...DEFAULT_MSG }, result: null };

export const initialState = {
  projects: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false,

  getProject: { project: undefined, message: { ...DEFAULT_MSG } },

  filterProjects: { ...apiState },
  deleteProject: { ...apiState },
  publishProject: { ...apiState },
  fetchProject: { ...apiState },
  updateProject: { ...apiState },
  addProject: { ...apiState }
};

function projectReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    case projectAction.resetState.type: {
      return initialState;
    }

    // Get project.
    case projectAction.getProject.REQUEST:
      return {
        ...state,
        getProject: { project: undefined, message: { ...DEFAULT_MSG } }
      };
    case projectAction.getProject.SUCCESS:
      return {
        ...state,
        getProject: { ...state.getProject, project: response }
      };
    case projectAction.getProject.FAILURE:
      return {
        ...state,
        getProject: {
          ...state.getProject,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case projectAction.getProjectsByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case projectAction.getProjectsByDistrictId.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        projects: response,
        loading: false,
        onDelete: false
      };
    }

    case projectAction.getProjectsByDistrictId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // CLEAN.
    case projectAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        open: false
      };
    }

    // filterProjects
    case projectAction.filterProjects.REQUEST: {
      return {
        ...state,
        filterProjects: { ...state.filterProjects, loading: true }
      };
    }

    case projectAction.filterProjects.SUCCESS: {
      return {
        ...state,
        filterProjects: { ...apiState, result: response }
      };
    }

    case projectAction.filterProjects.FAILURE: {
      return {
        ...state,
        filterProjects: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // deleteProject
    case projectAction.deleteProject.REQUEST: {
      return {
        ...state,
        deleteProject: { ...apiState, loading: true }
      };
    }

    case projectAction.deleteProject.SUCCESS: {
      return {
        ...state,
        deleteProject: { ...apiState, result: response }
      };
    }

    case projectAction.deleteProject.FAILURE: {
      return {
        ...state,
        deleteProject: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // publishProject
    case projectAction.publishProject.REQUEST: {
      return {
        ...state,
        publishProject: { ...apiState, loading: true }
      };
    }

    case projectAction.publishProject.SUCCESS: {
      return {
        ...state,
        publishProject: { ...apiState, result: response }
      };
    }

    case projectAction.publishProject.FAILURE: {
      return {
        ...state,
        publishProject: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // fetchProject
    case projectAction.fetchProject.REQUEST: {
      return {
        ...state,
        fetchProject: { ...apiState, loading: true }
      };
    }

    case projectAction.fetchProject.SUCCESS: {
      return {
        ...state,
        fetchProject: { ...apiState, result: response }
      };
    }

    case projectAction.fetchProject.FAILURE: {
      return {
        ...state,
        fetchProject: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // updateProject
    case projectAction.updateProject.REQUEST: {
      return {
        ...state,
        updateProject: { ...apiState, loading: true }
      };
    }

    case projectAction.updateProject.SUCCESS: {
      return {
        ...state,
        updateProject: { ...apiState, result: response }
      };
    }

    case projectAction.updateProject.FAILURE: {
      return {
        ...state,
        updateProject: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    // addProject
    case projectAction.addProject.REQUEST: {
      return {
        ...state,
        addProject: { ...apiState, loading: true }
      };
    }

    case projectAction.addProject.SUCCESS: {
      return {
        ...state,
        addProject: { ...apiState, result: response }
      };
    }

    case projectAction.addProject.FAILURE: {
      return {
        ...state,
        addProject: {
          ...apiState,
          message: { type: MSG_TYPES.ERROR, message: error.message }
        }
      };
    }

    default:
      return state;
  }
}

export default projectReducer;
