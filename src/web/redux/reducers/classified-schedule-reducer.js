import { apiResponseBaseState, MSG_TYPES } from 'utils';
import { classifiedScheduleAction } from 'redux/actions';

const initialState = {
  restore: { ...apiResponseBaseState() },
  active: { ...apiResponseBaseState() },
  transferService: { ...apiResponseBaseState() },
  transferServiceJob: { ...apiResponseBaseState() },
  update: { ...apiResponseBaseState() },
  deleteClassifiedSchedule: { ...apiResponseBaseState() }
};

export default function classifiedScheduleReducer(
  state = initialState,
  action
) {
  const { type, response, error, p } = action;

  switch (type) {
    // Restore.
    case classifiedScheduleAction.restoreClassifiedSchedule.REQUEST:
      return { ...state, restore: { ...apiResponseBaseState() } };

    case classifiedScheduleAction.restoreClassifiedSchedule.SUCCESS:
      return {
        ...state,
        restore: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response?.message }
        }
      };

    case classifiedScheduleAction.restoreClassifiedSchedule.FAILURE:
      return {
        ...state,
        restore: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Active.
    case classifiedScheduleAction.activeClassifiedSchedule.REQUEST:
      return { ...state, active: { ...apiResponseBaseState() } };

    case classifiedScheduleAction.activeClassifiedSchedule.SUCCESS:
      return {
        ...state,
        active: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response?.message }
        }
      };

    case classifiedScheduleAction.activeClassifiedSchedule.FAILURE:
      return {
        ...state,
        active: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Transfer service.
    case classifiedScheduleAction.transferService.REQUEST:
      return { ...state, transferService: { ...apiResponseBaseState() } };

    case classifiedScheduleAction.transferService.SUCCESS:
      return {
        ...state,
        transferService: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response?.message }
        }
      };

    case classifiedScheduleAction.transferService.FAILURE:
      return {
        ...state,
        transferService: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Transfer service job.
    case classifiedScheduleAction.transferServiceJob.REQUEST:
      return { ...state, transferServiceJob: { ...apiResponseBaseState() } };

    case classifiedScheduleAction.transferServiceJob.SUCCESS:
      return {
        ...state,
        transferServiceJob: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response?.message }
        }
      };

    case classifiedScheduleAction.transferServiceJob.FAILURE:
      return {
        ...state,
        transferServiceJob: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Update.
    case classifiedScheduleAction.updateClassifiedSchedule.REQUEST:
      return { ...state, update: { ...apiResponseBaseState() } };

    case classifiedScheduleAction.updateClassifiedSchedule.SUCCESS:
      return {
        ...state,
        update: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response?.message }
        }
      };

    case classifiedScheduleAction.updateClassifiedSchedule.FAILURE:
      return {
        ...state,
        update: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Delete.
    case classifiedScheduleAction.deleteClassifiedSchedule.REQUEST:
      return {
        ...state,
        deleteClassifiedSchedule: { ...apiResponseBaseState() }
      };

    case classifiedScheduleAction.deleteClassifiedSchedule.SUCCESS:
      return {
        ...state,
        deleteClassifiedSchedule: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response?.message }
        }
      };

    case classifiedScheduleAction.deleteClassifiedSchedule.FAILURE:
      return {
        ...state,
        deleteClassifiedSchedule: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // Reset state.
    case classifiedScheduleAction.RESET_STATE:
      return { ...initialState };

    default:
      return state;
  }
}
