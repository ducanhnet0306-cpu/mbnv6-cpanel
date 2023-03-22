import { takeEvery } from 'redux-saga/effects';
import { leadsService } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const leadsAction = {
  getLeads: { ...createRequestTypes('LEADS_GET_LEADS') },
  getTotalLeads: { ...createRequestTypes('LEADS_GET_TOTAL_LEADS') },
  editLead: { ...createRequestTypes('LEADS_EDIT_LEAD') },
  getLead: { ...createRequestTypes('LEADS_GET_LEAD') },

  CLEAN_MESSAGE: 'PROMOTIONS_CLEAN_MESSAGE',
  cleanMessage: () => action(leadsAction.CLEAN_MESSAGE),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = leadsAction.saga;
      const items = [
        saga.watchGetLeads,
        saga.watchGetTotalLeads,
        saga.watchGetLead,
        saga.watchEditLead
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetLeads() {
      yield takeEvery(leadsAction.getLeads.REQUEST, getLeads);
    },

    *watchGetTotalLeads() {
      yield takeEvery(leadsAction.getTotalLeads.REQUEST, getTotalLeads);
    },

    *watchEditLead() {
      yield takeEvery(leadsAction.editLead.REQUEST, editLead);
    },

    *watchGetLead() {
      yield takeEvery(leadsAction.getLead.REQUEST, getLead);
    }
  }
};

const getLeads = utilAction.bind(leadsAction.getLeads, leadsService.getLeads);

const getTotalLeads = utilAction.bind(
  leadsAction.getTotalLeads,
  leadsService.getTotalLeads
);

const editLead = utilAction.bind(leadsAction.editLead, leadsService.editLead);

const getLead = utilAction.bind(leadsAction.getLead, leadsService.getLead);
