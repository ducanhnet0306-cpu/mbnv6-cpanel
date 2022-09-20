import { takeEvery } from 'redux-saga/effects';
import { streetServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const streetAction = {
  getStreets: { ...createRequestTypes('STREET_GET_STREETS') },
  CLEAR_ALL_GET_STREETS: 'STREET_CLEAR_ALL_GET_STREETS',
  clearAllGetStreets: () => action(streetAction.CLEAR_ALL_GET_STREETS),
  addStreet: { ...createRequestTypes('STREET_ADD') },
  getStreet: { ...createRequestTypes('STREET_GET_STREET') },
  updateStreet: { ...createRequestTypes('STREET_UPDATE') },
  deleteStreet: { ...createRequestTypes('STREET_DELETE_STREET') },
  getStreetsByDistrictId: {
    ...createRequestTypes('STREET_GET_STREET_BY_DistrictId_STREET')
  },
  CLEAR_ALL_MODIFY_STREET: 'STREET_CLEAR_ALL_MODIFY_STREET',
  clearAllModifyStreet: () => action(streetAction.CLEAR_ALL_MODIFY_STREET),

  //Street Unapprove
  getStreetsUnapprove: {
    ...createRequestTypes('STREET_GET_UNAPPROVE_STREETS')
  },
  streetApprove: { ...createRequestTypes('STREET_APPROVE') },
  deleteStreetUnapprove: { ...createRequestTypes('STREET_UPDATE_UNAPPROVE') },

  saga: {
    *watchAll() {
      const saga = streetAction.saga;
      const items = [
        saga.watchGetStreets,
        saga.watchGetStreet,
        saga.watchAddStreet,
        saga.watchUpdateStreet,
        saga.watchDeleteStreet,
        saga.watchGetStreetsByDistrictId,
        saga.watchGetStreetsUnapprove,
        saga.watchStreetApprove,
        saga.watchUpdateStreetUnapprove
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetStreets() {
      yield takeEvery(streetAction.getStreets.REQUEST, getStreets);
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
        streetAction.getStreetsUnapprove.REQUEST,
        getStreetsUnapprove
      );
    },

    *watchStreetApprove() {
      yield takeEvery(streetAction.streetApprove.REQUEST, streetApprove);
    },

    *watchUpdateStreetUnapprove() {
      yield takeEvery(
        streetAction.deleteStreetUnapprove.REQUEST,
        deleteStreetUnapprove
      );
    }
  }
};

const getStreets = utilAction.bind(
  streetAction.getStreets,
  streetServices.getStreets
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

const getStreetsUnapprove = utilAction.bind(
  streetAction.getStreetsUnapprove,
  streetServices.getStreetsUnapprove
);

const streetApprove = utilAction.bind(
  streetAction.streetApprove,
  streetServices.streetApprove
);

const deleteStreetUnapprove = utilAction.bind(
  streetAction.deleteStreetUnapprove,
  streetServices.deleteStreetUnapprove
);
