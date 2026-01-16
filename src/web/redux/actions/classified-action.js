import { takeEvery } from 'redux-saga/effects';
import { classifiedServices } from 'services';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';
import { CLASSIFIED_STATES } from 'utils';

export const singleClassifiedActions = {
  CLEAN_MESSAGE: 'FUNCTION_CLEAN_MESSAGE'
};

export const classifiedAction = {
  getById: { ...createRequestTypes('CLASSIFIED_GET_BY_ID') },
  CLEAR_GET_CLASSIFIED_MESSAGE: 'CLASSIFIED_CLEAR_GET_CLASSIFIED_MESSAGE',
  clearGetClassifiedMessage: () =>
    action(classifiedAction.CLEAR_GET_CLASSIFIED_MESSAGE),
  getClassifieds: { ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS') },
  CLEAR_GET_CLASSIFIED_EXPIRES_BY_USER_ID_MESSAGE:
    'CLASSIFIED_CLEAR_GET_CLASSIFIED_EXPIRES_BY_USER_ID_MESSAGE',
  clearGetClassifiedExpiresByUserIdMessage: () =>
    action(classifiedAction.CLEAR_GET_CLASSIFIED_EXPIRES_BY_USER_ID_MESSAGE),
  getClassifiedExpiresByUserId: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS_EXPIRES_BY_USER_ID')
  },
  CLEAR_RESTORE_CLASSIFIED_MESSAGE:
    'CLASSIFIED_CLEAR_RESTORE_CLASSIFIED_MESSAGE',
  clearRestoreClassifiedMessage: () =>
    action(classifiedAction.CLEAR_RESTORE_CLASSIFIED_MESSAGE),
  restoreClassified: { ...createRequestTypes('CLASSIFIED_RESTORE_CLASSIFIED') },
  undoClassifieds: { ...createRequestTypes('CLASSIFIED_UNDELETE_ID') },

  cleanMessage: () => action(singleClassifiedActions.CLEAN_MESSAGE, {}),

  SHOW_REPORT: 'CLASSIFIED_SHOW_REPORT',
  showReport: p => action(classifiedAction.SHOW_REPORT, { p }),
  getClassifiedNotExpired: {
    ...createRequestTypes('CLASSIFIED_GET_NOT_EXPIRED')
  },
  transfer: {
    ...createRequestTypes('CLASSIFIED_TRANSFER')
  },
  CLEAR_CLASSIFIED_APPROVAL_MESSAGE:
    'CLASSIFIED_CLEAR_CLASSIFIED_APPROVAL_MESSAGE',
  clearClassifiedApprovalMessage: () =>
    action(classifiedAction.CLEAR_CLASSIFIED_APPROVAL_MESSAGE, {}),
  getClassifiedApproval: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIED_APPROVAL')
  },
  CLEAR_TRANSFER: 'CLASSIFIED_CLEAR_TRANSFER',
  clearTransfer: () => action(classifiedAction.CLEAR_TRANSFER),

  getReview: { ...createRequestTypes('CLASSIFIED_GET_REVIEW') },
  getClassifiedErrors: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIED_ERRORS')
  },
  CLEAR_REVIEW: 'CLASSIFIED_CLEAR_REVIEW',
  clearReview: () => action(classifiedAction.CLEAR_REVIEW),

  getClassifiedsWaitForReview: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS_WAIT_FOR_REVIEW')
  },

  updateUpSchedule: { ...createRequestTypes('CLASSIFIED_UPDATE_UP_SHEDULE') },
  getServiceHistory: {
    ...createRequestTypes('CLASSIFIED_GET_SERVICE_HISTORY')
  },

  queueUpdateClassifiedService: {
    ...createRequestTypes('QUEUE_UPDATE_CLASSIFIED_SERVICE')
  },
  getLatestClassifieds: {
    ...createRequestTypes('CLASSIFIED_GET_LATEST_CLASSIFIEDS')
  },

  CLEAR_ALL_GET_SERVICE_HISTORY: 'CLASSIFIED_CLEAR_ALL_GET_SERVICE_HISTORY',
  clearAllGetServiceHistory: () =>
    action(classifiedAction.CLEAR_ALL_GET_SERVICE_HISTORY),

  CLEAR_QUEUE_UPDATE_CLASSIFIED_SERVICE_MESSAGE:
    'CLASSIFIED_CLEAR_QUEUE_UPDATE_CLASSIFIED_SERVICE_MESSAGE',
  clearQueueUpdateClassifiedServiceMessage: () =>
    action(classifiedAction.CLEAR_QUEUE_UPDATE_CLASSIFIED_SERVICE_MESSAGE),

  getUpHistories: { ...createRequestTypes('CLASSIFIED_GET_UP_HISTORIES') },

  getClassifiedsRecruitmentNews: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIEDS_RECRUITMENT_NEWS')
  },

  getClassifiedItems: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIED_ITEMS')
  },
  getClassifiedTotal: {
    ...createRequestTypes('CLASSIFIED_GET_CLASSIFIED_TOTAL')
  },

  addClassifiedsLivestream: {
    ...createRequestTypes('CLASSIFIED_ADD_CLASSIFIEDS_LIVESTREAM')
  },
  CLEAN_ADD_CLASSIFIEDS_LIVESTREAM: 'CLEAN_ADD_CLASSIFIEDS_LIVESTREAM',
  cleanAddClassifiedsLivestream: () =>
    action(classifiedAction.CLEAN_ADD_CLASSIFIEDS_LIVESTREAM),

  saga: {
    *watchAll() {
      const saga = classifiedAction.saga;
      const items = [
        saga.watchGetClassifiedNotExpired,
        saga.watchTransfer,
        saga.watchGetClassifiedExpiresByUserId,
        saga.watchRestoreClassified,
        saga.watchGetClassifieds,
        saga.watchUndoClassifieds,
        saga.watchGetClassifiedApproval,
        saga.watchGetReview,
        saga.watchGetClassifiedErrors,
        saga.watchGetClassifiedsWaitForReview,
        saga.watchUpdateUpSchedule,
        saga.watchGetServiceHistory,
        saga.watchQueueUpdateClassifiedService,
        saga.watchGetLatestClassifieds,
        saga.watchGetUpHistories,
        saga.watchGetClassifiedsRecruitmentNews,
        saga.watchGetClassifiedItems,
        saga.watchGetClassifiedTotal,
        saga.watchAddClassifiedsLivestream
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetClassifiedNotExpired() {
      yield takeEvery(
        classifiedAction.getClassifiedNotExpired.REQUEST,
        getClassifiedNotExpired
      );
    },

    *watchTransfer() {
      yield takeEvery(classifiedAction.transfer.REQUEST, transferClassified);
    },

    *watchGetClassifiedExpiresByUserId() {
      yield takeEvery(
        classifiedAction.getClassifiedExpiresByUserId.REQUEST,
        getClassifiedExpiresByUserId
      );
    },

    *watchRestoreClassified() {
      yield takeEvery(
        classifiedAction.restoreClassified.REQUEST,
        restoreClassified
      );
    },
    *watchGetClassifieds() {
      yield takeEvery(classifiedAction.getClassifieds.REQUEST, getClassifieds);
    },
    *watchUndoClassifieds() {
      yield takeEvery(
        classifiedAction.undoClassifieds.REQUEST,
        undoClassifieds
      );
    },
    *watchGetClassifiedApproval() {
      yield takeEvery(
        classifiedAction.getClassifiedApproval.REQUEST,
        getClassifiedApproval
      );
    },

    *watchGetReview() {
      yield takeEvery(classifiedAction.getReview.REQUEST, getReview);
    },
    *watchGetClassifiedErrors() {
      yield takeEvery(
        classifiedAction.getClassifiedErrors.REQUEST,
        getClassifiedErrors
      );
    },

    *watchGetClassifiedsWaitForReview() {
      yield takeEvery(
        classifiedAction.getClassifiedsWaitForReview.REQUEST,
        getClassifiedsWaitForReview
      );
    },
    *watchUpdateUpSchedule() {
      yield takeEvery(
        classifiedAction.updateUpSchedule.REQUEST,
        updateUpSchedule
      );
    },
    *watchGetServiceHistory() {
      yield takeEvery(
        classifiedAction.getServiceHistory.REQUEST,
        getServiceHistory
      );
    },
    *watchQueueUpdateClassifiedService() {
      yield takeEvery(
        classifiedAction.queueUpdateClassifiedService.REQUEST,
        queueUpdateClassifiedService
      );
    },
    *watchGetLatestClassifieds() {
      yield takeEvery(
        classifiedAction.getLatestClassifieds.REQUEST,
        getLatestClassifieds
      );
    },
    *watchGetUpHistories() {
      yield takeEvery(classifiedAction.getUpHistories.REQUEST, getUpHistories);
    },
    *watchGetClassifiedsRecruitmentNews() {
      yield takeEvery(
        classifiedAction.getClassifiedsRecruitmentNews.REQUEST,
        getClassifiedsRecruitmentNews
      );
    },
    *watchGetClassifiedItems() {
      yield takeEvery(
        classifiedAction.getClassifiedItems.REQUEST,
        getClassifiedItems
      );
    },
    *watchGetClassifiedTotal() {
      yield takeEvery(
        classifiedAction.getClassifiedTotal.REQUEST,
        getClassifiedTotal
      );
    },
    *watchAddClassifiedsLivestream() {
      yield takeEvery(
        classifiedAction.addClassifiedsLivestream.REQUEST,
        addClassifiedsLivestream
      );
    }
  }
};

const getClassifiedNotExpired = utilAction.bind(
  classifiedAction.getClassifiedNotExpired,
  classifiedServices.getClassifiedNotExpired
);
const transferClassified = utilAction.bind(
  classifiedAction.transfer,
  classifiedServices.transfer
);

const getClassifiedExpiresByUserId = utilAction.bind(
  classifiedAction.getClassifiedExpiresByUserId,
  classifiedServices.getClassifiedExpiresByUserId
);

const restoreClassified = utilAction.bind(
  classifiedAction.restoreClassified,
  classifiedServices.restoreClassified
);

const getClassifieds = utilAction.bind(
  classifiedAction.getClassifieds,
  classifiedServices.getClassifieds
);

const undoClassifieds = utilAction.bind(
  classifiedAction.undoClassifieds,
  classifiedServices.undoClassifieds
);

const getClassifiedApproval = utilAction.bind(
  classifiedAction.getClassifiedApproval,
  classifiedServices.getClassifiedApproval
);

const getReview = utilAction.bind(
  classifiedAction.getReview,
  classifiedServices.getReview
);

const getClassifiedErrors = utilAction.bind(
  classifiedAction.getClassifiedErrors,
  classifiedServices.getClassifiedErrors
);

const getClassifiedsWaitForReview = utilAction.bind(
  classifiedAction.getClassifiedsWaitForReview,
  classifiedServices.getClassifiedsWaitForReview
);

const updateUpSchedule = utilAction.bind(
  classifiedAction.updateUpSchedule,
  classifiedServices.updateUpSchedule
);
const getServiceHistory = utilAction.bind(
  classifiedAction.getServiceHistory,
  classifiedServices.getServiceHistory
);

const queueUpdateClassifiedService = utilAction.bind(
  classifiedAction.queueUpdateClassifiedService,
  classifiedServices.queueUpdateClassifiedService
);

const getLatestClassifieds = utilAction.bind(
  classifiedAction.getLatestClassifieds,
  classifiedServices.getLatestClassifieds
);

const getUpHistories = utilAction.bind(
  classifiedAction.getUpHistories,
  classifiedServices.getUpHistories
);

const getClassifiedsRecruitmentNews = utilAction.bind(
  classifiedAction.getClassifiedsRecruitmentNews,
  classifiedServices.getClassifiedsRecruitmentNews
);

const getClassifiedItems = utilAction.bind(
  classifiedAction.getClassifiedItems,
  classifiedServices.getClassifiedItems
);

const getClassifiedTotal = utilAction.bind(
  classifiedAction.getClassifiedTotal,
  classifiedServices.getClassifiedTotal
);

const addClassifiedsLivestream = utilAction.bind(
  classifiedAction.addClassifiedsLivestream,
  classifiedServices.addClassifiedsLivestream
);
