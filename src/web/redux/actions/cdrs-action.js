import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { callDetailRecordServices } from 'services';

export const callDetailRecordAction = {
  getCallDetailRecords: {
    ...createRequestTypes('CALL_DETAIL_RECORD_GET_CALL_DETAIL_RECORDS')
  },
  getCallDetailRecordsTotal: {
    ...createRequestTypes('CALL_DETAIL_RECORD_GET_CALL_DETAIL_RECORDS_TOTAL')
  },
  CLEAN_MESSAGE: 'CALL_DETAIL_RECORD_CLEAN_MESSAGE',
  cleanMessage: () => action(callDetailRecordAction.CLEAN_MESSAGE),
  getListOfTypes: {
    ...createRequestTypes('CALL_DETAIL_RECORD_GET_LIST_OF_TYPES')
  },
  saga: {
    *watchAll() {
      const saga = callDetailRecordAction.saga;
      const items = [
        saga.watchGetCallDetailRecords,
        saga.watchGetCallDetailRecordsTotal,
        saga.watchGetListOfTypes
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetCallDetailRecords() {
      yield takeEvery(
        callDetailRecordAction.getCallDetailRecords.REQUEST,
        getCallDetailRecords
      );
    },
    *watchGetCallDetailRecordsTotal() {
      yield takeEvery(
        callDetailRecordAction.getCallDetailRecordsTotal.REQUEST,
        getCallDetailRecordsTotal
      );
    },
    *watchGetListOfTypes() {
      yield takeEvery(
        callDetailRecordAction.getListOfTypes.REQUEST,
        getListOfTypes
      );
    }
  }
};

const getCallDetailRecords = utilAction.bind(
  callDetailRecordAction.getCallDetailRecords,
  callDetailRecordServices.getCallDetailRecords
);
const getCallDetailRecordsTotal = utilAction.bind(
  callDetailRecordAction.getCallDetailRecordsTotal,
  callDetailRecordServices.getCallDetailRecordsTotal
);
const getListOfTypes = utilAction.bind(
  callDetailRecordAction.getListOfTypes,
  callDetailRecordServices.getListOfTypes
);
