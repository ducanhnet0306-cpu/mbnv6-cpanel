import { DEFAULT_MSG, getPageInfo, MSG_TYPES } from 'utils';
import { streetAction } from 'redux/actions';

const initialState = {
  getStreets: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    streets: []
  },
  getUnapproveStreets: {
    loading: false,
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    streetsUnapprove: []
  },
  streetsByDistrictId: [],
  deleteStreet: { ...DEFAULT_MSG },
  getStreet: { street: undefined, message: { ...DEFAULT_MSG } },
  approveStreet: {
    page_name: null,
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  deleteUnapproveStreet: { loading: false, message: { ...DEFAULT_MSG } },
  /** Item chung cho Add/Modify. */
  modifyStreet: { id: undefined, loading: false, message: { ...DEFAULT_MSG } },
  streetsCpanelByDistrictId: [],
  addedSuccess: false,
  isUpdated: false
};

export default function streetReducer(state = initialState, action) {
  const p = action.p || null;
  const resp = action.response || {};

  switch (action.type) {
    // Clear banner (1 item/list).
    case streetAction.CLEAR_ALL_GET_STREETS: {
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          pageCount: 0,
          message: { ...DEFAULT_MSG }
        },
        deleteStreet: { ...DEFAULT_MSG }
      };
    }
    case streetAction.CLEAR_ALL_MODIFY_STREET: {
      return {
        ...state,
        getStreet: { street: undefined, message: { ...DEFAULT_MSG } },
        modifyStreet: {
          id: undefined,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case streetAction.CLEAR_ALL_GET_UNAPPROVE_STREETS: {
      return {
        ...state,
        getUnapproveStreets: {
          loading: false,
          message: { ...DEFAULT_MSG },
          pageCount: 0,
          streetsUnapprove: []
        },
        deleteUnapproveStreet: { loading: false, message: { ...DEFAULT_MSG } }
      };
    }

    case streetAction.CLEAR_ALL_APPROVE_STREETS: {
      return {
        ...state,
        approveStreet: {
          page_name: null,
          loading: false,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    // Get total streets.
    case streetAction.getTotalStreets.REQUEST:
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: true,
          total: 0,
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.getTotalStreets.SUCCESS:
      const totalStreets = resp.total;
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          total: totalStreets
        }
      };
    case streetAction.getTotalStreets.FAILURE:
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: ''
          }
        }
      };

    // Get streets.
    case streetAction.getStreets.REQUEST:
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.getStreets.SUCCESS:
      // Add 'index' property.
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const streets = items.map((street, index) => ({
        ...street,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          pageCount: pageInfo.pageCount,
          streets
        }
      };
    case streetAction.getStreets.FAILURE:
      return {
        ...state,
        getStreets: {
          ...state.getStreets,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    // Delete street.
    case streetAction.deleteStreet.REQUEST:
      return { ...state, deleteStreet: { ...DEFAULT_MSG } };
    case streetAction.deleteStreet.SUCCESS:
      return {
        ...state,
        deleteStreet: { type: MSG_TYPES.SUCCESS, content: resp.message }
      };
    case streetAction.deleteStreet.FAILURE:
      return {
        ...state,
        deleteStreet: { type: MSG_TYPES.ERROR, content: action.error?.message }
      };

    // Get street.
    case streetAction.getStreet.REQUEST:
      return {
        ...state,
        getStreet: { street: undefined, message: { ...DEFAULT_MSG } }
      };
    case streetAction.getStreet.SUCCESS:
      return {
        ...state,
        getStreet: { ...state.getStreet, street: resp }
      };
    case streetAction.getStreet.FAILURE:
      return {
        ...state,
        getStreet: {
          ...state.getStreet,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Get streets unapprove.
    case streetAction.getUnapproveStreets.REQUEST:
      return {
        ...state,
        getUnapproveStreets: {
          loading: true,
          total: 0,
          streetsUnapprove: [],
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.getUnapproveStreets.SUCCESS: {
      const { total, items } = resp;
      const pageInfo = getPageInfo(p.offset, p.limit, total);
      const streetsUnapprove = items.map((streetUnapprove, index) => ({
        ...streetUnapprove,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getUnapproveStreets: {
          ...state.getUnapproveStreets,
          streetsUnapprove,
          loading: false,
          total,
          pageCount: pageInfo.pageCount
        }
      };
    }
    case streetAction.getUnapproveStreets.FAILURE:
      return {
        ...state,
        getUnapproveStreets: {
          ...state.getUnapproveStreets,
          loading: false,
          message: {
            type: MSG_TYPES.ERROR,
            content: action.error?.message
          }
        }
      };

    //Street approve
    case streetAction.approveStreet.REQUEST:
      return {
        ...state,
        approveStreet: {
          page_name: null,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.approveStreet.SUCCESS:
      return {
        ...state,
        approveStreet: {
          page_name: action.p.page_name,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.approveStreet.FAILURE:
      return {
        ...state,
        approveStreet: {
          page_name: null,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    //replace street unapprove
    case streetAction.deleteUnapproveStreet.REQUEST:
      return {
        ...state,
        deleteUnapproveStreet: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case streetAction.deleteUnapproveStreet.SUCCESS:
      return {
        ...state,
        deleteUnapproveStreet: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.deleteUnapproveStreet.FAILURE:
      return {
        ...state,
        deleteUnapproveStreet: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Modify street (Add/Update).
    case streetAction.addStreet.REQUEST:
    case streetAction.updateStreet.REQUEST:
      return {
        ...state,
        isUpdated: false,
        modifyStreet: {
          ...state.modifyStreet,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case streetAction.addStreet.SUCCESS:
      return {
        ...state,
        modifyStreet: {
          id: resp.id,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.updateStreet.SUCCESS:
      return {
        ...state,
        isUpdated: true,
        modifyStreet: {
          ...state.modifyStreet,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case streetAction.addStreet.FAILURE:
    case streetAction.updateStreet.FAILURE:
      return {
        ...state,
        isUpdated: false,
        modifyStreet: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case streetAction.getStreetsByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case streetAction.getStreetsByDistrictId.SUCCESS: {
      return {
        ...state,
        streetsByDistrictId: resp,
        loading: false,
        onDelete: false
      };
    }

    case streetAction.getStreetsByDistrictId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error?.message
        }
      };
    }

    // Get streets cpanel by district id.
    case streetAction.getStreetsCpanelByDistrictId.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case streetAction.getStreetsCpanelByDistrictId.SUCCESS: {
      return {
        ...state,
        streetsCpanelByDistrictId: resp,
        loading: false,
        onDelete: false
      };
    }

    case streetAction.getStreetsCpanelByDistrictId.FAILURE: {
      return {
        ...initialState,
        open: true,
        message: {
          type: 'error',
          content: action.error?.message
        }
      };
    }

    // Add street operator.
    case streetAction.addStreetOperator.REQUEST: {
      return {
        ...state,
        modifyStreet: {
          ...state.modifyStreet,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case streetAction.addStreetOperator.SUCCESS: {
      return {
        ...state,
        modifyStreet: {
          id: resp.id,
          name: resp.name,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    }

    case streetAction.addStreetOperator.FAILURE: {
      return {
        ...state,
        modifyStreet: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };
    }

    // Add street cpanel.
    case streetAction.addStreetCpanel.REQUEST: {
      return {
        ...state,
        addedSuccess: false,
        modifyStreet: {
          ...state.modifyStreet,
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    }

    case streetAction.addStreetCpanel.SUCCESS: {
      return {
        ...state,
        addedSuccess: true,
        modifyStreet: {
          id: resp.id,
          name: resp.name,
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    }

    case streetAction.addStreetCpanel.FAILURE: {
      return {
        ...state,
        addedSuccess: false,
        modifyStreet: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };
    }

    default:
      return state;
  }
}
