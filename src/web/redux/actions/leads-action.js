import { takeEvery } from 'redux-saga/effects';
import { leadsService } from 'services';
import { action, createRequestTypes, utilAction } from './util-action';

export const leadsAction = {
  getLeads: { ...createRequestTypes('LEADS_GET_LEADS') },
  getTotalLeads: { ...createRequestTypes('LEADS_GET_TOTAL_LEADS') },
  editStatusLead: { ...createRequestTypes('LEADS_EDIT_STATUS_LEAD') },
  getLead: { ...createRequestTypes('LEADS_GET_LEAD') },
  getStatusLead: { ...createRequestTypes('LEADS_GET_STATUS_LEAD') },
  getSourceLead: { ...createRequestTypes('LEADS_GET_SOURCE_LEAD') },

  CLEAN_MESSAGE: 'LEADS_CLEAN_MESSAGE',
  cleanMessage: () => action(leadsAction.CLEAN_MESSAGE),

  //saga watcher
  saga: {
    *watchAll() {
      const saga = leadsAction.saga;
      const items = [
        saga.watchGetLeads,
        saga.watchGetTotalLeads,
        saga.watchGetLead,
        saga.watchEditStatusLead,
        saga.watchGetStatusLead,
        saga.watchGetSourceLead
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetLeads() {
      yield takeEvery(leadsAction.getLeads.REQUEST, getLeads);
    },

    *watchGetTotalLeads() {
      yield takeEvery(leadsAction.getTotalLeads.REQUEST, getTotalLeads);
    },

    *watchEditStatusLead() {
      yield takeEvery(leadsAction.editStatusLead.REQUEST, editStatusLead);
    },

    *watchGetLead() {
      yield takeEvery(leadsAction.getLead.REQUEST, getLead);
    },
    *watchGetStatusLead() {
      yield takeEvery(leadsAction.getStatusLead.REQUEST, getStatusLead);
    },
    *watchGetSourceLead() {
      yield takeEvery(leadsAction.getSourceLead.REQUEST, getSourceLead);
    }
  }
};

const getLeads = utilAction.bind(leadsAction.getLeads, leadsService.getLeads);

const getTotalLeads = utilAction.bind(
  leadsAction.getTotalLeads,
  leadsService.getTotalLeads
);

const editStatusLead = utilAction.bind(
  leadsAction.editStatusLead,
  leadsService.editStatusLead
);

const getLead = utilAction.bind(leadsAction.getLead, leadsService.getLead);

const getStatusLead = utilAction.bind(
  leadsAction.getStatusLead,
  leadsService.getStatusLead
);

const getSourceLead = utilAction.bind(
  leadsAction.getSourceLead,
  leadsService.getSourceLead
);
