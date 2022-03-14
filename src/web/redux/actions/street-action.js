import { takeEvery } from 'redux-saga/effects';
import { streetServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const streetAction = {
  getStreets: { ...createRequestTypes('STREET_GET_STREETS') },
  CLEAR_ALL_GET_STREETS_MESSAGE: 'STREET_CLEAR_ALL_GET_STREETS_MESSAGE',
  clearAllGetStreetsMessage: () =>
    action(streetAction.CLEAR_ALL_GET_STREETS_MESSAGE),
  addStreet: { ...createRequestTypes('STREET_ADD') },
  getStreet: { ...createRequestTypes('STREET_GET_STREET') },
  CLEAR_GET_STREET_MESSAGE: 'STREET_CLEAR_GET_STREET_MESSAGE',
  clearGetStreetMessage: () => action(streetAction.CLEAR_GET_STREET_MESSAGE),
  updateStreet: { ...createRequestTypes('STREET_UPDATE') },
  deleteStreet: { ...createRequestTypes('STREET_DELETE_STREET') },
  CLEAR_DELETE_STREET_MESSAGE: 'STREET_CLEAR_DELETE_STREET_MESSAGE',
  clearDeleteStreetMessage: () =>
    action(streetAction.CLEAR_DELETE_STREET_MESSAGE),
  CLEAR_MODIFY_STREET_MESSAGE: 'STREET_CLEAR_MODIFY_STREET_MESSAGE',
  clearModifyStreetMessage: () =>
    action(streetAction.CLEAR_MODIFY_STREET_MESSAGE),
  CLEAR_STREET: 'STREET_CLEAR_STREET',
  clearStreet: () => action(streetAction.CLEAR_STREET),

  saga: {
    *watchAll() {
      const saga = streetAction.saga;
      const items = [
        saga.watchGetStreets,
        saga.watchGetStreet,
        saga.watchAddStreet,
        saga.watchUpdateStreet,
        saga.watchDeleteStreet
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
