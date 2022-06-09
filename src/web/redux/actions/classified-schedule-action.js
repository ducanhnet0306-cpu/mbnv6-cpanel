import { takeEvery } from 'redux-saga/effects';
import { createRequestTypes } from './util-action';
import { action, utilAction } from '.';
import { classifiedScheduleServices } from 'services';

const PREFIX = 'CLASSIFIED_SCHEDULE_';

export const classifiedScheduleAction = {
  restoreClassifiedSchedule: {
    ...createRequestTypes(PREFIX + 'RESTORE')
  },
  activeClassifiedSchedule: { ...createRequestTypes(PREFIX + 'ACTIVE') },
  transferService: { ...createRequestTypes(PREFIX + 'TRANSFER_SERVICE') },
  updateClassifiedSchedule: { ...createRequestTypes(PREFIX + 'UPDATE') },
  deleteClassifiedSchedule: { ...createRequestTypes(PREFIX + 'DELETE') },
  RESET_STATE: PREFIX + 'RESET_STATE',
  resetState: () => action(classifiedScheduleAction.RESET_STATE),
  saga: {
    *watchAll() {
      const saga = classifiedScheduleAction.saga;
      const items = [
        saga.watchRestoreClassifiedSchedule,
        saga.watchActiveClassifiedSchedule,
        saga.watchTransferService,
        saga.watchUpdateClassifiedSchedule,
        saga.watchDeleteClassifiedSchedule
      ];
      yield utilAction.watchAll(items);
    },

    *watchRestoreClassifiedSchedule() {
      yield takeEvery(
        classifiedScheduleAction.restoreClassifiedSchedule.REQUEST,
        restoreClassifiedSchedule
      );
    },

    *watchActiveClassifiedSchedule() {
      yield takeEvery(
        classifiedScheduleAction.activeClassifiedSchedule.REQUEST,
        activeClassifiedSchedule
      );
    },

    *watchTransferService() {
      yield takeEvery(
        classifiedScheduleAction.transferService.REQUEST,
        transferService
      );
    },

    *watchUpdateClassifiedSchedule() {
      yield takeEvery(
        classifiedScheduleAction.updateClassifiedSchedule.REQUEST,
        updateClassifiedSchedule
      );
    },

    *watchDeleteClassifiedSchedule() {
      yield takeEvery(
        classifiedScheduleAction.deleteClassifiedSchedule.REQUEST,
        deleteClassifiedSchedule
      );
    }
  }
};

const restoreClassifiedSchedule = utilAction.bind(
  classifiedScheduleAction.restoreClassifiedSchedule,
  classifiedScheduleServices.restoreClassifiedSchedule
);

const activeClassifiedSchedule = utilAction.bind(
  classifiedScheduleAction.activeClassifiedSchedule,
  classifiedScheduleServices.activeClassifiedSchedule
);

const transferService = utilAction.bind(
  classifiedScheduleAction.transferService,
  classifiedScheduleServices.transferService
);

const updateClassifiedSchedule = utilAction.bind(
  classifiedScheduleAction.updateClassifiedSchedule,
  classifiedScheduleServices.updateClassifiedSchedule
);

const deleteClassifiedSchedule = utilAction.bind(
  classifiedScheduleAction.deleteClassifiedSchedule,
  classifiedScheduleServices.deleteClassifiedSchedule
);
