import { takeEvery } from 'redux-saga/effects';
import { action, createRequestTypes, utilAction } from '.';
import { syscodeServices } from 'services';

const PREFIX = 'SYSCODE_';

export const syscodeAction = {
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
  resetState: () => action(syscodeAction.RESET_STATE),

  saga: {
    *watchAll() {
      const saga = syscodeAction.saga;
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
      yield takeEvery(syscodeAction.getSites.REQUEST, getSites);
    },

    *watchGetSysTables() {
      yield takeEvery(syscodeAction.getSysTables.REQUEST, getSysTables);
    },

    *watchGetSysCodeMappings() {
      yield takeEvery(
        syscodeAction.getSysCodeMappings.REQUEST,
        getSysCodeMappings
      );
    },

    *watchGetSysCodesToMapping() {
      yield takeEvery(
        syscodeAction.getSysCodesToMapping.REQUEST,
        getSysCodesToMapping
      );
    },

    *watchMappingSysCode() {
      yield takeEvery(syscodeAction.mappingSysCode.REQUEST, mappingSysCode);
    }
  }
};

const getSites = utilAction.bind(
  syscodeAction.getSites,
  syscodeServices.getSites
);

const getSysTables = utilAction.bind(
  syscodeAction.getSysTables,
  syscodeServices.getSysTables
);

const getSysCodeMappings = utilAction.bind(
  syscodeAction.getSysCodeMappings,
  syscodeServices.getSysCodeMappings
);

const getSysCodesToMapping = utilAction.bind(
  syscodeAction.getSysCodesToMapping,
  syscodeServices.getSysCodesToMapping
);

const mappingSysCode = utilAction.bind(
  syscodeAction.mappingSysCode,
  syscodeServices.mappingSysCode
);
