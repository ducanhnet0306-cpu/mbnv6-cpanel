import { action, utilAction, createRequestTypes } from '.';
import { takeEvery } from 'redux-saga/effects';
import { agentServices } from 'services';

export const agentAction = {
  CLEAR_GET_AGENTS_MESSAGE: 'AGENT_CLEAN_GET_AGENT_MESSAGE',
  clearGetAgentsMessage: () => action(agentAction.CLEAR_GET_AGENTS_MESSAGE, {}),
  CLEAR_DELETE_AGENT_MESSAGE: 'AGENT_CLEAR_DELETE_AGENT_MESSAGE',
  clearDeleteAgentMessage: () => action(agentAction.CLEAR_DELETE_AGENT_MESSAGE),
  CLEAR_GET_AGENT_MESSAGE: 'AGENT_CLEAR_GET_AGENT_MESSAGE',
  clearGetAgentMessage: () => action(agentAction.CLEAR_GET_AGENT_MESSAGE),
  CLEAR_UPDATE_AGENT_MESSAGE: 'AGENT_CLEAR_UPDATE_AGENT_MESSAGE',
  clearUpdateAgentMessage: () => action(agentAction.CLEAR_UPDATE_AGENT_MESSAGE),
  CLEAR_REVIEW_AGENT_MESSAGE: 'AGENT_CLEAR_REVIEW_AGENT_MESSAGE',
  clearReviewAgentMessage: () => action(agentAction.CLEAR_REVIEW_AGENT_MESSAGE),
  CLEAR_ADD_INVITATION_MESSAGE: 'AGENT_CLEAR_ADD_INVITATION_MESSAGE',
  clearAddInvitationMessage: () =>
    action(agentAction.CLEAR_ADD_INVITATION_MESSAGE),
  CLEAR_GET_AGENT_SELF_CHILDS_MESSAGE:
    'AGENT_CLEAR_GET_AGENT_SELF_CHILDS_MESSAGE',
  clearGetAgentSelfChildsMessage: () =>
    action(agentAction.CLEAR_GET_AGENT_SELF_CHILDS_MESSAGE),
  CLEAR_UPDATE_COMMISSION_MESSAGE: 'AGENT_CLEAR_UPDATE_COMMISSION_MESSAGE',
  clearUpdateCommissionMessage: () =>
    action(agentAction.CLEAR_UPDATE_COMMISSION_MESSAGE),
  getAgents: { ...createRequestTypes('AGENT_GET_AGENTS') },
  deleteAgent: { ...createRequestTypes('AGENT_DELETE_AGENT') },
  getAgent: { ...createRequestTypes('AGENT_GET_AGENT') },
  updateAgent: { ...createRequestTypes('AGENT_PUT_AGENTS') },
  reviewAgent: { ...createRequestTypes('AGENT_REVIEW_AGENTS') },
  getAgentSelfChilds: { ...createRequestTypes('AGENT_GET_SELF_CHILDS_AGENTS') },
  addInvitation: { ...createRequestTypes('AGENT_ADD_INVITATION_AGENTS') },
  getCommissionTypes: {
    ...createRequestTypes('AGENT_GET_COMMISSION_TYPES_AGENTS')
  },
  updateAgentCommission: {
    ...createRequestTypes('AGENT_PUT_COMMISSION_AGENTS')
  },

  addAgent: { ...createRequestTypes('AGENT_ADD_AGENT') },

  CLEAR_ALL_ADD_AGENT: 'AGENT_CLEAR_ALL_ADD_AGENT',
  clearAllAddAgent: () => action(agentAction.CLEAR_ALL_ADD_AGENT),

  getByPhone: { ...createRequestTypes('AGENT_GET_BY_PHONE') },

  CLEAR_GET_BY_PHONE: 'AGENT_CLEAR_GET_BY_PHONE',
  clearGetByPhone: () => action(agentAction.CLEAR_GET_BY_PHONE),

  getStatisticMember: { ...createRequestTypes('AGENT_GET_STATISTIC_MEMBER') },
  getStatisticTransaction: {
    ...createRequestTypes('AGENT_GET_STATISTIC_TRANSACTION')
  },

  getStatisticCommission: {
    ...createRequestTypes('AGENT_GET_STATISTIC_COMMISSION')
  },

  getStatisticInvoice: {
    ...createRequestTypes('AGENT_GET_STATISTIC_INVOICE')
  },

  getStatisticPosting: {
    ...createRequestTypes('AGENT_GET_STATISTIC_POSTING')
  },

  getCommission: {
    ...createRequestTypes('AGENT_GET_COMMISSION')
  },

  getStatisticCommissionListing: {
    ...createRequestTypes('AGENT_GET_STATISTIC_COMMISSION_LISTING')
  },

  getStatisticCommissionType: {
    ...createRequestTypes('AGENT_GET_STATISTIC_COMMISSION_TYPE')
  },

  resetState: { type: 'AGENT_INIT' },

  CLEAR_GET_AGENT: 'AGENT_CLEAR_GET_AGENT',
  clearGetAgent: () => action(agentAction.CLEAR_GET_AGENT),

  // Saga Watchers.
  saga: {
    *watchAll() {
      const saga = agentAction.saga;
      const items = [
        saga.watchGetAgents,
        saga.watchDeleteAgent,
        saga.watchGetAgent,
        saga.watchUpdateAgent,
        saga.watchReviewAgent,
        saga.watchGetAgentSelfChilds,
        saga.watchAddInvitation,
        saga.watchGetCommissionTypes,
        saga.watchUpdateAgentCommission,
        saga.watcAddAgent,
        saga.watchGetByPhone,
        saga.watchGetStatisticMember,
        saga.watchGetStatisticTransaction,
        saga.watchGetStatisticCommission,
        saga.watchGetStatisticInvoice,
        saga.watchGetStatisticPosting,
        saga.watchGetCommission,
        saga.watchGetStatisticCommissionListing,
        saga.watchGetStatisticCommissionType
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetAgents() {
      yield takeEvery(agentAction.getAgents.REQUEST, getAgents);
    },
    *watchDeleteAgent() {
      yield takeEvery(agentAction.deleteAgent.REQUEST, deleteAgent);
    },
    *watchGetAgent() {
      yield takeEvery(agentAction.getAgent.REQUEST, getAgent);
    },
    *watchUpdateAgent() {
      yield takeEvery(agentAction.updateAgent.REQUEST, updateAgent);
    },
    *watchReviewAgent() {
      yield takeEvery(agentAction.reviewAgent.REQUEST, reviewAgent);
    },
    *watchGetAgentSelfChilds() {
      yield takeEvery(
        agentAction.getAgentSelfChilds.REQUEST,
        getAgentSelfChilds
      );
    },
    *watchAddInvitation() {
      yield takeEvery(agentAction.addInvitation.REQUEST, addInvitation);
    },
    *watchGetCommissionTypes() {
      yield takeEvery(
        agentAction.getCommissionTypes.REQUEST,
        getCommissionTypes
      );
    },
    *watchUpdateAgentCommission() {
      yield takeEvery(
        agentAction.updateAgentCommission.REQUEST,
        updateAgentCommission
      );
    },
    *watcAddAgent() {
      yield takeEvery(agentAction.addAgent.REQUEST, addAgent);
    },
    *watchGetByPhone() {
      yield takeEvery(agentAction.getByPhone.REQUEST, getByPhone);
    },

    *watchGetStatisticMember() {
      yield takeEvery(
        agentAction.getStatisticMember.REQUEST,
        getStatisticMember
      );
    },
    *watchGetStatisticTransaction() {
      yield takeEvery(
        agentAction.getStatisticTransaction.REQUEST,
        getStatisticTransaction
      );
    },
    *watchGetStatisticCommission() {
      yield takeEvery(
        agentAction.getStatisticCommission.REQUEST,
        getStatisticCommission
      );
    },
    *watchGetStatisticInvoice() {
      yield takeEvery(
        agentAction.getStatisticInvoice.REQUEST,
        getStatisticInvoice
      );
    },
    *watchGetStatisticPosting() {
      yield takeEvery(
        agentAction.getStatisticPosting.REQUEST,
        getStatisticPosting
      );
    },
    *watchGetCommission() {
      yield takeEvery(agentAction.getCommission.REQUEST, getCommission);
    },
    *watchGetStatisticCommissionListing() {
      yield takeEvery(
        agentAction.getStatisticCommissionListing.REQUEST,
        getStatisticCommissionListing
      );
    },
    *watchGetStatisticCommissionType() {
      yield takeEvery(
        agentAction.getStatisticCommissionType.REQUEST,
        getStatisticCommissionType
      );
    }
  }
};

const getAgents = utilAction.bind(
  agentAction.getAgents,
  agentServices.getAgents
);
const deleteAgent = utilAction.bind(
  agentAction.deleteAgent,
  agentServices.deleteAgent
);
const getAgent = utilAction.bind(agentAction.getAgent, agentServices.getAgent);
const updateAgent = utilAction.bind(
  agentAction.updateAgent,
  agentServices.updateAgent
);
const reviewAgent = utilAction.bind(
  agentAction.reviewAgent,
  agentServices.reviewAgent
);
const getAgentSelfChilds = utilAction.bind(
  agentAction.getAgentSelfChilds,
  agentServices.getAgentSelfChilds
);
const addInvitation = utilAction.bind(
  agentAction.addInvitation,
  agentServices.addInvitation
);
const getCommissionTypes = utilAction.bind(
  agentAction.getCommissionTypes,
  agentServices.getCommissionTypes
);
const updateAgentCommission = utilAction.bind(
  agentAction.updateAgentCommission,
  agentServices.updateAgentCommission
);

const addAgent = utilAction.bind(agentAction.addAgent, agentServices.addAgent);

const getByPhone = utilAction.bind(
  agentAction.getByPhone,
  agentServices.getByPhone
);

const getStatisticMember = utilAction.bind(
  agentAction.getStatisticMember,
  agentServices.getStatisticMember
);

const getStatisticTransaction = utilAction.bind(
  agentAction.getStatisticTransaction,
  agentServices.getStatisticTransaction
);

const getStatisticCommission = utilAction.bind(
  agentAction.getStatisticCommission,
  agentServices.getStatisticCommission
);

const getStatisticInvoice = utilAction.bind(
  agentAction.getStatisticInvoice,
  agentServices.getStatisticInvoice
);

const getStatisticPosting = utilAction.bind(
  agentAction.getStatisticPosting,
  agentServices.getStatisticPosting
);

const getCommission = utilAction.bind(
  agentAction.getCommission,
  agentServices.getStatisticCommission
);

const getStatisticCommissionListing = utilAction.bind(
  agentAction.getStatisticCommissionListing,
  agentServices.getStatisticCommissionListing
);

const getStatisticCommissionType = utilAction.bind(
  agentAction.getStatisticCommissionType,
  agentServices.getStatisticCommissionType
);
