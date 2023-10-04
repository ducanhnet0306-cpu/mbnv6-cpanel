import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes } from '.';
import { callDetailRecordServices } from 'services';

export const callDetailRecordAction = {
  getCallDetailRecords: {
    ...createRequestTypes('CALL_DETAIL_RECORD_GET_CALL_DETAIL_RECORDS')
  },
  saga: {
    *watchAll() {
      const saga = callDetailRecordAction.saga;
      const items = [saga.watchGetCallDetailRecords];
      yield utilAction.watchAll(items);
    },
    *watchGetCallDetailRecords() {
      yield takeEvery(
        callDetailRecordAction.getCallDetailRecords.REQUEST,
        getCallDetailRecords
      );
    }
  }
};

const getCallDetailRecords = utilAction.bind(
  callDetailRecordAction.getCallDetailRecords,
  callDetailRecordServices.getCallDetailRecords
);
