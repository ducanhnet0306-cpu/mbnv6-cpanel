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
  getStatusStatistics: { ...createRequestTypes('LEADS_GET_STATUS_STATISTICS') },
  postLockLead: { ...createRequestTypes('LEADS_POST_LOCK_LEAD') },
  postTransferLead: { ...createRequestTypes('LEADS_POST_TRANSFER_LEAD') },
  getLeadsManage: { ...createRequestTypes('LEADS_GET_LEAD_MANAGE') },
  getTotalLeadsManage: { ...createRequestTypes('LEADS_GET_TOTAL_LEAD_MANAGE') },
  getLeadByPhone: { ...createRequestTypes('LEADS_GET_LEAD_BY_PHONE') },
  click2call: { ...createRequestTypes('LEADS_POST_CLICK_2_CALL') },
  selfAssignedLead: { ...createRequestTypes('LEADS_SELF_ASSIGNED_LEAD') },
  deleteSelfAssignedLead: {
    ...createRequestTypes('LEADS_DELETE_SELF_ASSIGNED_LEAD')
  },

  CLEAN_MESSAGE: 'LEADS_CLEAN_MESSAGE',
  cleanMessage: () => action(leadsAction.CLEAN_MESSAGE),

  CLEAN_GET_LEAD: 'CLEAN_GET_LEAD',
  cleanGetLead: () => action(leadsAction.CLEAN_GET_LEAD),

  // add-lead-by-sale
  addLeadBySale: { ...createRequestTypes('LEAD_ADD_LEAD_BY_SALE') },
  CLEAN_ADD_LEAD_BY_SALE: 'CLEAN_ADD_LEAD_BY_SALE',
  cleanAddLeadBySale: () => action(leadsAction.CLEAN_ADD_LEAD_BY_SALE),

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
        saga.watchGetSourceLead,
        saga.watchGetStatusStatistics,
        saga.watchPostLockLead,
        saga.watchPostTransferLead,
        saga.watchGetLeadsManage,
        saga.watchGetTotalLeadsManage,
        saga.watchGetLeadByPhone,
        saga.watchClick2call,
        saga.watchAddLeadBySale,
        saga.watchSelfAssignedLead,
        saga.watchDeleteSelfAssignedLead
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
    },

    *watchGetStatusStatistics() {
      yield takeEvery(
        leadsAction.getStatusStatistics.REQUEST,
        getStatusStatistics
      );
    },

    *watchPostLockLead() {
      yield takeEvery(leadsAction.postLockLead.REQUEST, postLockLead);
    },

    *watchPostTransferLead() {
      yield takeEvery(leadsAction.postTransferLead.REQUEST, postTransferLead);
    },

    *watchGetLeadsManage() {
      yield takeEvery(leadsAction.getLeadsManage.REQUEST, getLeadsManage);
    },

    *watchGetTotalLeadsManage() {
      yield takeEvery(
        leadsAction.getTotalLeadsManage.REQUEST,
        getTotalLeadsManage
      );
    },

    *watchGetLeadByPhone() {
      yield takeEvery(leadsAction.getLeadByPhone.REQUEST, getLeadByPhone);
    },

    *watchClick2call() {
      yield takeEvery(leadsAction.click2call.REQUEST, click2call);
    },

    *watchAddLeadBySale() {
      yield takeEvery(leadsAction.addLeadBySale.REQUEST, addLeadBySale);
    },

    *watchSelfAssignedLead() {
      yield takeEvery(leadsAction.selfAssignedLead.REQUEST, selfAssignedLead);
    },

    *watchDeleteSelfAssignedLead() {
      yield takeEvery(
        leadsAction.deleteSelfAssignedLead.REQUEST,
        deleteSelfAssignedLead
      );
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

const getStatusStatistics = utilAction.bind(
  leadsAction.getStatusStatistics,
  leadsService.getStatusStatistics
);

const postLockLead = utilAction.bind(
  leadsAction.postLockLead,
  leadsService.postLockLead
);

const postTransferLead = utilAction.bind(
  leadsAction.postTransferLead,
  leadsService.postTransferLead
);

const getLeadsManage = utilAction.bind(
  leadsAction.getLeadsManage,
  leadsService.getLeadsManage
);

const getTotalLeadsManage = utilAction.bind(
  leadsAction.getTotalLeadsManage,
  leadsService.getTotalLeadsManage
);

const getLeadByPhone = utilAction.bind(
  leadsAction.getLeadByPhone,
  leadsService.getLeadByPhone
);

const click2call = utilAction.bind(
  leadsAction.click2call,
  leadsService.click2Call
);

const addLeadBySale = utilAction.bind(
  leadsAction.addLeadBySale,
  leadsService.addLeadBySale
);

const selfAssignedLead = utilAction.bind(
  leadsAction.selfAssignedLead,
  leadsService.selfAssignedLead
);

const deleteSelfAssignedLead = utilAction.bind(
  leadsAction.deleteSelfAssignedLead,
  leadsService.deleteSelfAssignedLead
);
