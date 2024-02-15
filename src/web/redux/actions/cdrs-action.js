import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { cdrsServices } from 'services';

export const cdrsAction = {
  getCallDetailRecords: {
    ...createRequestTypes('CDRS_GET_CALL_DETAIL_RECORDS')
  },
  getCallDetailRecordsTotal: {
    ...createRequestTypes('CDRS_GET_CALL_DETAIL_RECORDS_TOTAL')
  },
  getCallDetailRecordsByPhone: {
    ...createRequestTypes('CDRS_GET_CALL_DETAIL_RECORDS_BY_PHONE')
  },
  CLEAN_MESSAGE: 'CDRS_CLEAN_MESSAGE',
  cleanMessage: () => action(cdrsAction.CLEAN_MESSAGE),
  getListOfTypes: {
    ...createRequestTypes('CDRS_GET_LIST_OF_TYPES')
  },
  saga: {
    *watchAll() {
      const saga = cdrsAction.saga;
      const items = [
        saga.watchGetCallDetailRecords,
        saga.watchGetCallDetailRecordsTotal,
        saga.watchGetListOfTypes,
        saga.watchGetCallDetailRecordsByPhone
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetCallDetailRecords() {
      yield takeEvery(
        cdrsAction.getCallDetailRecords.REQUEST,
        getCallDetailRecords
      );
    },
    *watchGetCallDetailRecordsTotal() {
      yield takeEvery(
        cdrsAction.getCallDetailRecordsTotal.REQUEST,
        getCallDetailRecordsTotal
      );
    },
    *watchGetListOfTypes() {
      yield takeEvery(cdrsAction.getListOfTypes.REQUEST, getListOfTypes);
    },
    *watchGetCallDetailRecordsByPhone() {
      yield takeEvery(
        cdrsAction.getCallDetailRecordsByPhone.REQUEST,
        getCallDetailRecordsByPhone
      );
    }
  }
};

const getCallDetailRecords = utilAction.bind(
  cdrsAction.getCallDetailRecords,
  cdrsServices.getCallDetailRecords
);
const getCallDetailRecordsTotal = utilAction.bind(
  cdrsAction.getCallDetailRecordsTotal,
  cdrsServices.getCallDetailRecordsTotal
);
const getListOfTypes = utilAction.bind(
  cdrsAction.getListOfTypes,
  cdrsServices.getListOfTypes
);
const getCallDetailRecordsByPhone = utilAction.bind(
  cdrsAction.getCallDetailRecordsByPhone,
  cdrsServices.getCallDetailRecordsByPhone
);
