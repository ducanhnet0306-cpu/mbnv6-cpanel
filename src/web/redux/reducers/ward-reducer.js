import { addIndex, DEFAULT_MSG, MSG_TYPES, getPageInfo } from 'utils';
import { wardAction } from '../actions/ward-action';

export const initialState = {
  getWardMerges: {
    wardMerges: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  getTotalWardMerges: { total: 0, loading: false },
  migrateWardById: {
    code: '',
    name: '',
    city_name: '',
    merge_name: '',
    ward_id: 0,
    old_ward_code: '',
    old_ward_name: '',
    city_id: 0,
    status: 0,
    ward_max_code: ''
  },
  wardById: {
    id: 0,
    code: '',
    code_url: '',
    name: ''
  },
  results: [],
  getMigrateWards: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    migrateWards: []
  },
  loading: false,
  open: false,
  message: {
    type: null,
    content: null
  },
  onDelete: false,
  ward: { value: {}, _id: 0 },
  /** Item chung cho Add/Modify. */
  modifyWard: { id: undefined, loading: false, message: { ...DEFAULT_MSG } },
  mappingWardMerges: { id: null, loading: false, message: { ...DEFAULT_MSG } },
  updateMigrateWardCompleted: {
    loading: false,
    message: { type: null, content: null }
  }
};

function wardReducer(state = initialState, action) {
  let { type, response, error, p } = action;

  switch (type) {
    // GET (ward).
    case wardAction.getWard.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.getWard.SUCCESS: {
      return {
        ...state,
        wardById: { ...response },
        loading: false
      };
    }

    case wardAction.getWard.FAILURE: {
      return {
        ...state,
        open: true,
        wardById: { ...initialState.wardById },
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    // GET (wards).
    case wardAction.getWardsByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.getWardsByDistrictId.SUCCESS: {
      addIndex(response, 0);

      return {
        ...state,
        results: response,
        loading: false,
        onDelete: false
      };
    }

    case wardAction.getWardsByDistrictId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // Modify (Add/Update).
    case wardAction.addWard.REQUEST:
    case wardAction.editWard.REQUEST:
      return {
        ...state,
        modifyWard: { id: null, loading: true, message: { ...DEFAULT_MSG } }
      };
    case wardAction.addWard.SUCCESS:
      return {
        ...state,
        modifyWard: {
          ...state.modifyWard,
          id: response.id,
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        }
      };
    case wardAction.editWard.SUCCESS:
      return {
        ...state,
        modifyWard: {
          ...state.modifyWard,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case wardAction.addWard.FAILURE:
    case wardAction.editWard.FAILURE:
      return {
        ...state,
        modifyWard: {
          ...state.modifyWard,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // GET (migrate ward).
    case wardAction.getMigrateWardById.REQUEST: {
      return {
        ...state,
        migrateWardById: { ...state.migrateWardById },
        loading: true,
        message: null
      };
    }

    case wardAction.getMigrateWardById.SUCCESS: {
      return {
        ...state,
        migrateWardById: { ...response },
        loading: false
      };
    }

    case wardAction.getMigrateWardById.FAILURE: {
      return {
        ...state,
        open: true,
        message: {
          type: MSG_TYPES.ERROR,
          content: error.message
        }
      };
    }

    // Get WardMerges.
    case wardAction.getWardMerges.REQUEST:
      return {
        ...state,
        getWardMerges: {
          loading: true,
          wardMerges: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case wardAction.getWardMerges.SUCCESS: {
      const { items } = response;
      const results = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getWardMerges: {
          ...state.getWardMerges,
          loading: false,
          wardMerges: results
        }
      };
    }

    case wardAction.getWardMerges.FAILURE:
      return {
        ...state,
        getWardMerges: {
          ...state.getWardMerges,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };

    // GetTotalWardMerges.
    case wardAction.getTotalWardMerges.REQUEST: {
      return {
        ...state,
        getTotalWardMerges: {
          ...state.getTotalWardMerges
        },
        loading: true
      };
    }

    case wardAction.getTotalWardMerges.SUCCESS: {
      const { total } = response;
      return {
        ...state,
        getTotalWardMerges: {
          ...state.getTotalWardMerges,
          total: total
        },
        loading: false
      };
    }

    case wardAction.getTotalWardMerges.FAILURE: {
      return {
        ...state,
        loading: false
      };
    }

    case wardAction.CLEAR_GET_LIST:
      return {
        ...state,
        getWardMerges: {
          loading: false,
          wardMerges: [],
          message: { ...DEFAULT_MSG }
        }
      };

    // Mapping WardMerges.
    case wardAction.mappingWardMerges.REQUEST:
      return {
        ...state,
        mappingWardMerges: {
          id: null,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case wardAction.mappingWardMerges.SUCCESS:
      return {
        ...state,
        mappingWardMerges: {
          ...state.mappingWardMerges,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: response.message }
        }
      };
    case wardAction.mappingWardMerges.FAILURE:
      return {
        ...state,
        mappingWardMerges: {
          ...state.mappingWardMerges,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear modify data.
    case wardAction.CLEAR_ALL_MODIFY_WARD:
      return {
        ...state,
        wardById: { ...initialState.wardById },
        modifyWard: { id: null, loading: false, message: { ...DEFAULT_MSG } }
      };

    // Clear mapping wardMerges.
    case wardAction.CLEAR_ALL_MAPPING_WARD_MERGES:
      return {
        ...state,
        wardById: { ...initialState.wardById },
        mappingWardMerges: {
          id: null,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };

    // DELETE.
    case wardAction.deleteWard.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case wardAction.deleteWard.SUCCESS: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: response.message
        },
        onDelete: true
      };
    }

    case wardAction.deleteWard.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: error.message
        }
      };
    }

    // Get migrate wards.
    case wardAction.getMigrateWards.REQUEST:
      return {
        ...state,
        getMigrateWards: {
          loading: true,
          total: 0,
          migrateWards: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case wardAction.getMigrateWards.SUCCESS: {
      const { total, items } = response;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const migrateWards = items.map((migrateWards, index) => ({
        ...migrateWards,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getMigrateWards: {
          ...state.getMigrateWards,
          migrateWards,
          loading: false,
          total,
          pageCount: pageInfo.pageCount
        }
      };
    }
    case wardAction.getMigrateWards.FAILURE:
      return {
        ...state,
        getMigrateWards: {
          ...state.getMigrateWards,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    // PUT updateMigrateWardCompleted
    case wardAction.updateMigrateWardCompleted.REQUEST: {
      return {
        ...state,
        updateMigrateWardCompleted: {
          ...state.updateMigrateWardCompleted,
          loading: true
        }
      };
    }

    case wardAction.updateMigrateWardCompleted.SUCCESS: {
      return {
        ...state,
        updateMigrateWardCompleted: {
          loading: false,
          message: { type: 'success', content: response.message }
        }
      };
    }

    case wardAction.updateMigrateWardCompleted.FAILURE: {
      return {
        ...state,
        updateMigrateWardCompleted: {
          loading: false,
          message: { type: 'error', content: error?.message }
        }
      };
    }

    // clear migrateWardById
    case wardAction.CLEAR_GET_MIGRATE_WARD:
      return {
        ...state,
        migrateWardById: initialState.migrateWardById
      };

    // clear updateMigrateWardCompleted
    case wardAction.CLEAR_UPDATE_MIGRATE_WARD_COMPLETED: {
      return {
        ...state,
        updateMigrateWardCompleted: {
          ...state.updateMigrateWardCompleted,
          message: { type: null, content: null }
        }
      };
    }

    // CLEAN.
    case wardAction.CLEAN_MESSAGE: {
      return {
        ...state,
        loading: false,
        open: false
      };
    }

    default:
      return state;
  }
}

export default wardReducer;
