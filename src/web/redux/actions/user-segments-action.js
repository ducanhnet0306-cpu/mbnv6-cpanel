import { userSegmentsServices } from 'services';
import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from 'redux-saga/effects';

export const userSegmentsAction = {
  // list
  getUserSegments: { ...createRequestTypes('USER_SEGMENTS_GET_USER_SEGMENTS') },
  getUserSegmentsFilters: {
    ...createRequestTypes('USER_SEGMENTS_GET_USER_SEGMENTS_FILTERS')
  },
  CLEAR_ALL_GET_USER_SEGMENTS: 'CLEAR_ALL_GET_USER_SEGMENTS',
  clearAllUserSegments: () =>
    action(userSegmentsAction.CLEAR_ALL_GET_USER_SEGMENTS),

  // detail
  getDetail: { ...createRequestTypes('USER_SEGMENT_GET_DETAIL') },
  getSegmentHistory: { ...createRequestTypes('USER_SEGMENT_GET_HISTORY') },
  getTickets: { ...createRequestTypes('USER_SEGMENT_GET_TICKETS') },
  getTicketDetail: { ...createRequestTypes('USER_SEGMENT_GET_TICKET_DETAIL') },
  getTicketConfigures: {
    ...createRequestTypes('USER_SEGMENT_GET_TICKET_CONFIGURES')
  },
  createTicket: { ...createRequestTypes('USER_SEGMENT_CREATE_TICKET') },
  deleteTicket: { ...createRequestTypes('USER_SEGMENT_DELETE_TICKET') },
  updateTicket: { ...createRequestTypes('USER_SEGMENT_UPDATE_TICKET') },

  CLEAN_CREATE_TICKET: 'USER_SEGMENT_CLEAN_CREATE_TICKET',
  cleanCreateTicket: () => action(userSegmentsAction.CLEAN_CREATE_TICKET, {}),
  CLEAN_DELETE_TICKET: 'USER_SEGMENT_CLEAN_DELETE_TICKET',
  cleanDeleteTicket: () => action(userSegmentsAction.CLEAN_DELETE_TICKET, {}),
  CLEAN_UPDATE_TICKET: 'USER_SEGMENT_CLEAN_UPDATE_TICKET',
  cleanUpdateTicket: () => action(userSegmentsAction.CLEAN_UPDATE_TICKET, {}),

  saga: {
    *watchAll() {
      const saga = userSegmentsAction.saga;
      const items = [
        saga.watchGetUserSegments,
        saga.watchGetUserSegmentsFilters,
        saga.watchGetDetail,
        saga.watchGetSegmentHistory,
        saga.watchGetTickets,
        saga.watchGetTicketDetail,
        saga.watchGetTicketConfigures,
        saga.watchCreateTicket,
        saga.watchDeleteTicket,
        saga.watchUpdateTicket
      ];
      yield utilAction.watchAll(items);
    },

    *watchGetUserSegments() {
      yield takeEvery(
        userSegmentsAction.getUserSegments.REQUEST,
        getUserSegments
      );
    },
    *watchGetUserSegmentsFilters() {
      yield takeEvery(
        userSegmentsAction.getUserSegmentsFilters.REQUEST,
        getUserSegmentsFilters
      );
    },
    *watchGetDetail() {
      yield takeEvery(userSegmentsAction.getDetail.REQUEST, getDetail);
    },
    *watchGetSegmentHistory() {
      yield takeEvery(
        userSegmentsAction.getSegmentHistory.REQUEST,
        getSegmentHistory
      );
    },
    *watchGetTickets() {
      yield takeEvery(userSegmentsAction.getTickets.REQUEST, getTickets);
    },
    *watchGetTicketDetail() {
      yield takeEvery(
        userSegmentsAction.getTicketDetail.REQUEST,
        getTicketDetailSaga
      );
    },
    *watchGetTicketConfigures() {
      yield takeEvery(
        userSegmentsAction.getTicketConfigures.REQUEST,
        getTicketConfiguresSaga
      );
    },
    *watchCreateTicket() {
      yield takeEvery(userSegmentsAction.createTicket.REQUEST, createTicket);
    },
    *watchDeleteTicket() {
      yield takeEvery(
        userSegmentsAction.deleteTicket.REQUEST,
        deleteTicketSaga
      );
    },
    *watchUpdateTicket() {
      yield takeEvery(
        userSegmentsAction.updateTicket.REQUEST,
        updateTicketSaga
      );
    }
  }
};

const getUserSegments = utilAction.bind(
  userSegmentsAction.getUserSegments,
  userSegmentsServices.getUserSegments
);
const getUserSegmentsFilters = utilAction.bind(
  userSegmentsAction.getUserSegmentsFilters,
  userSegmentsServices.getUserSegmentsFilters
);
const getDetail = utilAction.bind(
  userSegmentsAction.getDetail,
  userSegmentsServices.getDetail
);
const getSegmentHistory = utilAction.bind(
  userSegmentsAction.getSegmentHistory,
  userSegmentsServices.getSegmentHistory
);
const getTickets = utilAction.bind(
  userSegmentsAction.getTickets,
  userSegmentsServices.getTickets
);
const getTicketDetailSaga = utilAction.bind(
  userSegmentsAction.getTicketDetail,
  userSegmentsServices.getTicketDetail
);
const getTicketConfiguresSaga = utilAction.bind(
  userSegmentsAction.getTicketConfigures,
  userSegmentsServices.getTicketConfigures
);
const createTicket = utilAction.bind(
  userSegmentsAction.createTicket,
  userSegmentsServices.createTicket
);
const deleteTicketSaga = utilAction.bind(
  userSegmentsAction.deleteTicket,
  userSegmentsServices.deleteTicket
);
const updateTicketSaga = utilAction.bind(
  userSegmentsAction.updateTicket,
  userSegmentsServices.updateTicket
);
