import { addIndex, DEFAULT_MSG } from 'utils';
import { projectAction } from 'redux/actions';

export const initialState = {
  projects: [],
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false,

  getProject: { project: undefined, message: { ...DEFAULT_MSG } }
};

function projectReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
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

    default:
      return state;
  }
}

export default projectReducer;
