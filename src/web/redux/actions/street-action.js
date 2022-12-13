import { takeEvery } from 'redux-saga/effects';
import { streetServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const streetAction = {
  getStreets: { ...createRequestTypes('STREET_GET_STREETS') },
  getTotalStreets: { ...createRequestTypes('STREET_GET_TOTAL_STREETS') },
  CLEAR_ALL_GET_STREETS: 'STREET_CLEAR_ALL_GET_STREETS',
  clearAllGetStreets: () => action(streetAction.CLEAR_ALL_GET_STREETS),
  addStreet: { ...createRequestTypes('STREET_ADD') },
  getStreet: { ...createRequestTypes('STREET_GET_STREET') },
  updateStreet: { ...createRequestTypes('STREET_UPDATE') },
  deleteStreet: { ...createRequestTypes('STREET_DELETE_STREET') },
  getStreetsByDistrictId: {
    ...createRequestTypes('STREET_GET_STREET_BY_DistrictId_STREET')
  },
  // Street Cpanel
  getStreetsCpanelByDistrictId: {
    ...createRequestTypes('STREET_GET_STREET_CPANEL_BY_DistrictId_STREET')
  },
  addStreetOperator: { ...createRequestTypes('STREET_ADD_OPERATOR') },
  addStreetCpanel: { ...createRequestTypes('STREET_ADD_CPANEL') },
  CLEAR_ALL_MODIFY_STREET: 'STREET_CLEAR_ALL_MODIFY_STREET',
  clearAllModifyStreet: () => action(streetAction.CLEAR_ALL_MODIFY_STREET),

  //Street Unapprove
  getUnapproveStreets: {
    ...createRequestTypes('STREET_GET_UNAPPROVE_STREETS')
  },
  approveStreet: { ...createRequestTypes('STREET_APPROVE') },
  deleteUnapproveStreet: { ...createRequestTypes('STREET_UPDATE_UNAPPROVE') },
  CLEAR_ALL_GET_UNAPPROVE_STREETS: 'CLEAR_ALL_GET_UNAPPROVE_STREETS',
  clearAllGetUnapproveStreets: () =>
    action(streetAction.CLEAR_ALL_GET_UNAPPROVE_STREETS),

  CLEAR_ALL_APPROVE_STREETS: 'CLEAR_ALL_APPROVE_STREETS',
  clearAllApproveStreets: () => action(streetAction.CLEAR_ALL_APPROVE_STREETS),

  saga: {
    *watchAll() {
      const saga = streetAction.saga;
      const items = [
        saga.watchGetStreets,
        saga.watchGetTotalStreets,
        saga.watchGetStreet,
        saga.watchAddStreet,
        saga.watchUpdateStreet,
        saga.watchDeleteStreet,
        saga.watchGetStreetsByDistrictId,
        saga.watchGetStreetsUnapprove,
        saga.watchStreetApprove,
        saga.watchUpdateStreetUnapprove,
        saga.watchGetStreetsCpanelByDistrictId,
        saga.watchAddStreetCpanel,
        saga.watchAddStreetOperator
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetStreets() {
      yield takeEvery(streetAction.getStreets.REQUEST, getStreets);
    },

    *watchGetTotalStreets() {
      yield takeEvery(streetAction.getTotalStreets.REQUEST, getTotalStreets);
    },

    *watchAddStreet() {
      yield takeEvery(streetAction.addStreet.REQUEST, addStreet);
    },

    *watchGetStreet() {
      yield takeEvery(streetAction.getStreet.REQUEST, getStreet);
    },

    *watchUpdateStreet() {
      yield takeEvery(streetAction.updateStreet.REQUEST, updateStreet);
    },

    *watchDeleteStreet() {
      yield takeEvery(streetAction.deleteStreet.REQUEST, deleteStreet);
    },
    *watchGetStreetsByDistrictId() {
      yield takeEvery(
        streetAction.getStreetsByDistrictId.REQUEST,
        getStreetsByDistrictId
      );
    },

    *watchGetStreetsUnapprove() {
      yield takeEvery(
        streetAction.getUnapproveStreets.REQUEST,
        getUnapproveStreets
      );
    },

    *watchStreetApprove() {
      yield takeEvery(streetAction.approveStreet.REQUEST, approveStreet);
    },

    *watchUpdateStreetUnapprove() {
      yield takeEvery(
        streetAction.deleteUnapproveStreet.REQUEST,
        deleteUnapproveStreet
      );
    },

    *watchGetStreetsCpanelByDistrictId() {
      yield takeEvery(
        streetAction.getStreetsCpanelByDistrictId.REQUEST,
        getStreetsCpanelByDistrictId
      );
    },

    *watchAddStreetCpanel() {
      yield takeEvery(streetAction.addStreetCpanel.REQUEST, addStreetCpanel);
    },

    *watchAddStreetOperator() {
      yield takeEvery(
        streetAction.addStreetOperator.REQUEST,
        addStreetOperator
      );
    }
  }
};

const getStreets = utilAction.bind(
  streetAction.getStreets,
  streetServices.getStreets
);

const getTotalStreets = utilAction.bind(
  streetAction.getTotalStreets,
  streetServices.getTotalStreets
);

const addStreet = utilAction.bind(
  streetAction.addStreet,
  streetServices.addStreet
);

const updateStreet = utilAction.bind(
  streetAction.updateStreet,
  streetServices.updateStreet
);

const deleteStreet = utilAction.bind(
  streetAction.deleteStreet,
  streetServices.deleteStreet
);

const getStreet = utilAction.bind(
  streetAction.getStreet,
  streetServices.getStreet
);

const getStreetsByDistrictId = utilAction.bind(
  streetAction.getStreetsByDistrictId,
  streetServices.getStreetsByDistrictId
);

const getUnapproveStreets = utilAction.bind(
  streetAction.getUnapproveStreets,
  streetServices.getUnapproveStreets
);

const approveStreet = utilAction.bind(
  streetAction.approveStreet,
  streetServices.approveStreet
);

const deleteUnapproveStreet = utilAction.bind(
  streetAction.deleteUnapproveStreet,
  streetServices.deleteUnapproveStreet
);

const getStreetsCpanelByDistrictId = utilAction.bind(
  streetAction.getStreetsCpanelByDistrictId,
  streetServices.getStreetsCpanelByDistrictId
);

const addStreetCpanel = utilAction.bind(
  streetAction.addStreetCpanel,
  streetServices.addStreetCpanel
);

const addStreetOperator = utilAction.bind(
  streetAction.addStreetOperator,
  streetServices.addStreetOperator
);
