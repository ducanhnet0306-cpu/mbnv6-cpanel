import { takeEvery } from 'redux-saga/effects';
import { leadsService } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const leadsAction = {
  getLeads: { ...createRequestTypes('LEADS_GET_LEADS') },
  getTotalLeads: { ...createRequestTypes('LEADS_GET_TOTAL_LEADS') },

  CLEAN_MESSAGE: 'PROMOTIONS_CLEAN_MESSAGE',
  cleanMessage: () => action(leadsAction.CLEAN_MESSAGE),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = leadsAction.saga;
      const items = [saga.watchGetLeads, saga.watchGetTotalLeads];

      yield utilAction.watchAll(items);
    },

    *watchGetLeads() {
      yield takeEvery(leadsAction.getLeads.REQUEST, getLeads);
    },

    *watchGetTotalLeads() {
      yield takeEvery(leadsAction.getTotalLeads.REQUEST, getTotalLeads);
    }
  }
};

const getLeads = utilAction.bind(leadsAction.getLeads, leadsService.getLeads);

const getTotalLeads = utilAction.bind(
  leadsAction.getTotalLeads,
  leadsService.getTotalLeads
);
