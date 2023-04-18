import { takeEvery } from 'redux-saga/effects';
import { action, createRequestTypes, utilAction } from '.';
import { mappingServices } from 'services';

const PREFIX = 'MAPPINGS_';

export const mappingAction = {
  getSites: { ...createRequestTypes(PREFIX + 'GET_SITES') },
  getSysTables: { ...createRequestTypes(PREFIX + 'GET_SYSTABLES') },
  getSysCodeMappings: {
    ...createRequestTypes(PREFIX + 'GET_SYSCODE_MAPPINGS')
  },
  getSysCodesToMapping: {
    ...createRequestTypes(PREFIX + 'GET_SYSCODES_TO_MAPPINGS')
  },
  mappingSysCode: { ...createRequestTypes(PREFIX + 'MAPPING_SYSCODE') },
  RESET_STATE: PREFIX + 'RESET_STATE',
  resetState: () => action(mappingAction.RESET_STATE),

  saga: {
    *watchAll() {
      const saga = mappingAction.saga;
      const items = [
        saga.watchGetSites,
        saga.watchGetSysTables,
        saga.watchGetSysCodeMappings,
        saga.watchGetSysCodesToMapping,
        saga.watchMappingSysCode
      ];

      yield utilAction.watchAll(items);
    },

    *watchGetSites() {
      yield takeEvery(mappingAction.getSites.REQUEST, getSites);
    },

    *watchGetSysTables() {
      yield takeEvery(mappingAction.getSysTables.REQUEST, getSysTables);
    },

    *watchGetSysCodeMappings() {
      yield takeEvery(
        mappingAction.getSysCodeMappings.REQUEST,
        getSysCodeMappings
      );
    },

    *watchGetSysCodesToMapping() {
      yield takeEvery(
        mappingAction.getSysCodesToMapping.REQUEST,
        getSysCodesToMapping
      );
    },

    *watchMappingSysCode() {
      yield takeEvery(mappingAction.mappingSysCode.REQUEST, mappingSysCode);
    }
  }
};

const getSites = utilAction.bind(
  mappingAction.getSites,
  mappingServices.getSites
);

const getSysTables = utilAction.bind(
  mappingAction.getSysTables,
  mappingServices.getSysTables
);

const getSysCodeMappings = utilAction.bind(
  mappingAction.getSysCodeMappings,
  mappingServices.getSysCodeMappings
);

const getSysCodesToMapping = utilAction.bind(
  mappingAction.getSysCodesToMapping,
  mappingServices.getSysCodesToMapping
);

const mappingSysCode = utilAction.bind(
  mappingAction.mappingSysCode,
  mappingServices.mappingSysCode
);
