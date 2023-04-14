import { statStaffsAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

export const initialState = {
  statStaffs: [],
  loading: false,
  message: { ...DEFAULT_MSG }
};

export default function statStaffsReducer(state = initialState, action) {
  let { type, response, error } = action;
  switch (type) {
    // GET statStaffs
    case statStaffsAction.getStatStaffs.REQUEST:
      return {
        ...state,
        loading: true,
        statStaffs: [],
        message: { ...DEFAULT_MSG }
      };

    case statStaffsAction.getStatStaffs.SUCCESS:
      return {
        ...state,
        loading: false,
        statStaffs: response
      };

    case statStaffsAction.getStatStaffs.FAILURE:
      return {
        ...state,
        message: {
          type: MSG_TYPES.ERROR,
          content: error?.message
        }
      };

    // CLEAN message
    case statStaffsAction.CLEAN_MESSAGE:
      return {
        ...state,
        loading: false,
        message: { ...DEFAULT_MSG }
      };

    default:
      return state;
  }
}
