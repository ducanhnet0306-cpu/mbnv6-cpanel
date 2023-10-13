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
  saga: {
    *watchAll() {
      const saga = callDetailRecordAction.saga;
      const items = [
        saga.watchGetCallDetailRecords,
        saga.watchGetCallDetailRecordsTotal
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
