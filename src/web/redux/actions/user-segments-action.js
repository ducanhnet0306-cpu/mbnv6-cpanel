import { action, createRequestTypes, utilAction } from '.';
import { takeEvery } from '@redux-saga/core/effects';
import { userSegmentServices } from 'services';

export const userSegmentAction = {
    getDetail: { ...createRequestTypes('USER_SEGMENT_GET_DETAIL') },
    getSegmentHistory: { ...createRequestTypes('USER_SEGMENT_GET_HISTORY') },
    getTickets: { ...createRequestTypes('USER_SEGMENT_GET_TICKETS') },
    createTicket: { ...createRequestTypes('USER_SEGMENT_CREATE_TICKET') },
    deleteTicket: { ...createRequestTypes('USER_SEGMENT_DELETE_TICKET') },

    CLEAN_CREATE_TICKET: 'USER_SEGMENT_CLEAN_CREATE_TICKET',
    cleanCreateTicket: () => action(userSegmentAction.CLEAN_CREATE_TICKET, {}),
    CLEAN_DELETE_TICKET: 'USER_SEGMENT_CLEAN_DELETE_TICKET',
    cleanDeleteTicket: () => action(userSegmentAction.CLEAN_DELETE_TICKET, {}),

    saga: {
        *watchAll() {
            const saga = userSegmentAction.saga;
            const items = [
                saga.watchGetDetail,
                saga.watchGetSegmentHistory,
                saga.watchGetTickets,
                saga.watchCreateTicket,
                saga.watchDeleteTicket
            ];
            yield utilAction.watchAll(items);
        },
        *watchGetDetail() {
            yield takeEvery(userSegmentAction.getDetail.REQUEST, getDetail);
        },
        *watchGetSegmentHistory() {
            yield takeEvery(userSegmentAction.getSegmentHistory.REQUEST, getSegmentHistory);
        },
        *watchGetTickets() {
            yield takeEvery(userSegmentAction.getTickets.REQUEST, getTickets);
        },
        *watchCreateTicket() {
            yield takeEvery(userSegmentAction.createTicket.REQUEST, createTicket);
        },
        *watchDeleteTicket() {
            yield takeEvery(userSegmentAction.deleteTicket.REQUEST, deleteTicketSaga);
        }
    }
};

const getDetail = utilAction.bind(userSegmentAction.getDetail, userSegmentServices.getDetail);
const getSegmentHistory = utilAction.bind(
    userSegmentAction.getSegmentHistory,
    userSegmentServices.getSegmentHistory
);
const getTickets = utilAction.bind(userSegmentAction.getTickets, userSegmentServices.getTickets);
const createTicket = utilAction.bind(
    userSegmentAction.createTicket,
    userSegmentServices.createTicket
);
const deleteTicketSaga = utilAction.bind(
    userSegmentAction.deleteTicket,
    userSegmentServices.deleteTicket
);
