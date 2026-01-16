import { addIndex, DEFAULT_MSG, MSG_TYPES, getPageInfo } from 'utils';
const { classifiedAction, singleClassifiedActions } = require('redux/actions');

// Dữ liệu mặc định, tách ra biến riêng để khi reset
// sử dụng lại cho tiện.
const getClassifiedNotExpired = {
  loading: false,
  total: undefined,
  message: { ...DEFAULT_MSG }
};

const defaultListData = {
  total: 0,
  items: [],
  page: 0,
  pageCount: 0,
  message: { type: null, content: null }
};
const initialState = {
  result: {},
  getClassifiedNotExpired,
  results: [],
  loading: false,
  open: false,
  message: { type: null, content: null },
  items: [],
  nDelete: false,
  getClassifiedExpiresByUserId: {
    total: 0,
    loading: false,
    message: { type: null, content: null }
  },
  restoreClassified: { loading: false, message: { type: null, content: null } },
  getClassifiedApproval: {
    total: 0,
    classifiedApproval: [],

    page: 0,
    pageCount: 0,
    message: { type: null, content: null }
  },
  getClassifieds: {
    total: 0,
    items: [],
    page: 0,
    pageCount: 0,
    message: { type: null, content: null }
  },
  getClassifiedItems: {
    items: [],
    loading: false,
    message: { type: null, content: null }
  },
  getClassifiedTotal: {
    total: 0,
    loading: false
  },
  getClassifiedsWaitForReview: { ...defaultListData },
  getServiceHistory: {
    loading: false,
    total: 0,
    items: [],
    page: 0,
    pageCount: 0,
    message: { ...DEFAULT_MSG }
  },
  refesh: false,
  loading: false,
  defaultLimit: 20,
  getReview: { classified: undefined, message: { ...DEFAULT_MSG } },
  classifiedErrors: null,

  queueUpdateClassifiedService: {
    loading: false,
    message: { type: null, content: null }
  },
  getLatestClassifieds: [],
  upHistories: {},
  getClassifiedsRecruitmentNews: {
    ...defaultListData
  },
  classifiedsLivestream: {
    loading: false,
    message: { ...DEFAULT_MSG }
  }
};

function classifiedReducer(state = initialState, action) {
  let resp = action.response || {};
  let p = action.p || {};

  switch (action.type) {
    // GET CLASSIFIED BY PHONE.
    case classifiedAction.getClassifiedExpiresByUserId.REQUEST: {
      return {
        ...state,
        getClassifiedExpiresByUserId: {
          ...state.getClassifiedExpiresByUserId,
          total: 0,
          loading: true
        }
      };
    }

    case classifiedAction.getClassifiedExpiresByUserId.SUCCESS: {
      return {
        ...state,
        getClassifiedExpiresByUserId: {
          ...state.getClassifiedExpiresByUserId,
          total: resp.total,
          loading: false
        }
      };
    }

    case classifiedAction.getClassifiedExpiresByUserId.FAILURE: {
      return {
        ...state,
        getClassifiedExpiresByUserId: {
          ...state.getClassifiedExpiresByUserId,
          total: 0,
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };
    }
    // Undelete Classifieds.
    case classifiedAction.undoClassifieds.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedAction.undoClassifieds.SUCCESS: {
      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        message: {
          type: 'success',
          content: resp.message
        }
      };
    }

    case classifiedAction.undoClassifieds.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    // Thống kê số tin chưa quá hạn theo user.
    case classifiedAction.getClassifiedNotExpired.REQUEST:
      return {
        ...state,
        getClassifiedNotExpired: { ...getClassifiedNotExpired }
      };

    case classifiedAction.getClassifiedNotExpired.SUCCESS:
      return {
        ...state,
        getClassifiedNotExpired: {
          ...state.getClassifiedNotExpired,
          loading: false,
          total: resp.total
        }
      };

    case classifiedAction.getClassifiedNotExpired.FAILURE:
      return {
        ...state,
        getClassifiedNotExpired: {
          ...state.getClassifiedNotExpired,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear data của transfer.
    case classifiedAction.CLEAR_TRANSFER:
      return {
        ...state,
        getClassifiedNotExpired: { ...getClassifiedNotExpired }
      };

    case classifiedAction.getClassifieds.REQUEST: {
      return {
        ...state,
        getClassifieds: {
          ...state.getClassifieds,
          items: []
        },
        loading: true
      };
    }
    case classifiedAction.getClassifieds.SUCCESS: {
      let { items, total } = resp;
      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));
      return {
        ...state,
        getClassifieds: {
          ...state.getClassifieds,
          items,
          total: total,

          ...pageInfo
        },
        loading: false,
        refesh: false
      };
    }
    case classifiedAction.getClassifieds.FAILURE: {
      return {
        ...initialState,
        open: true,
        getClassifieds: {
          ...state.getClassifieds,
          total: 0,
          message: { type: 'error', content: action.error.message }
        },
        loading: false
      };
    }

    case classifiedAction.transfer.REQUEST:
      return {
        ...state,
        transfer: {
          loading: true,
          response: undefined,
          error: undefined
        }
      };
    case classifiedAction.transfer.SUCCESS:
      return {
        ...state,
        transfer: {
          ...state.transfer,
          loading: false,
          response: resp
        }
      };
    case classifiedAction.transfer.FAILURE:
      return {
        ...state,
        transfer: {
          ...state.transfer,
          loading: false,
          error: action.error
        }
      };

    case classifiedAction.restoreClassified.REQUEST: {
      return {
        ...state,
        restoreClassified: {
          ...state.restoreClassified,
          loading: true
        }
      };
    }

    case classifiedAction.restoreClassified.SUCCESS: {
      return {
        ...state,
        restoreClassified: {
          loading: false,
          message: { type: 'success', content: 'Phục hồi tin thành công' }
        }
      };
    }

    case classifiedAction.restoreClassified.FAILURE: {
      return {
        ...initialState,
        restoreClassified: {
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };
    }

    case classifiedAction.getClassifiedApproval.REQUEST:
      return {
        ...initialState,
        getClassifiedApproval: {
          ...state.getClassifiedApproval,
          classifiedApproval: []
        }
      };

    case classifiedAction.getClassifiedApproval.SUCCESS:
      addIndex(resp, 0);
      return {
        ...initialState,
        getClassifiedApproval: {
          ...state.getClassifiedApproval,
          classifiedApproval: resp
        }
      };

    case classifiedAction.getClassifiedApproval.FAILURE:
      return {
        ...initialState,
        getClassifiedApproval: {
          ...state.getClassifiedApproval,
          message: { type: 'error', content: 'Không tìm thấy' }
        }
      };

    // CLEAN MESSAGE
    case singleClassifiedActions.CLEAN_MESSAGE: {
      return { ...state, open: false, message: { type: null, content: null } };
    }

    case classifiedAction.CLEAR_GET_CLASSIFIED_EXPIRES_BY_USER_ID_MESSAGE:
      return {
        ...state,
        getClassifiedExpiresByUserId: {
          ...state.getClassifiedExpiresByUserId,
          message: { type: null, content: null }
        }
      };

    case classifiedAction.CLEAR_RESTORE_CLASSIFIED_MESSAGE:
      return {
        ...state,
        restoreClassified: {
          ...state.restoreClassified,
          message: { type: null, content: null }
        }
      };

    case classifiedAction.CLEAR_CLASSIFIED_APPROVAL_MESSAGE:
      return {
        ...state,
        getClassifiedApproval: {
          ...state.getClassifiedApproval,
          message: { type: null, content: null }
        }
      };

    case classifiedAction.CLEAR_GET_CLASSIFIED_MESSAGE: {
      return {
        ...state,
        getClassifieds: {
          ...state.getClassifieds,
          message: { type: null, content: null }
        }
      };
    }

    case classifiedAction.CLEAR_QUEUE_UPDATE_CLASSIFIED_SERVICE_MESSAGE: {
      return {
        ...state,
        queueUpdateClassifiedService: {
          ...state.queueUpdateClassifiedService,
          message: { type: null, content: null }
        }
      };
    }

    // Get classified to review.
    case classifiedAction.getReview.REQUEST:
      return {
        ...state,
        getReview: {
          classified: undefined,
          is_locked: false,
          message: { ...DEFAULT_MSG }
        }
      };
    case classifiedAction.getReview.SUCCESS:
      const message = { ...DEFAULT_MSG };
      // Có thông báo trả về.
      if (resp.message) {
        message.type = MSG_TYPES.WARNING;
        message.content = resp.message;
      }
      return { ...state, getReview: { ...state.getReview, ...resp, message } };
    case classifiedAction.getReview.FAILURE:
      return {
        ...state,
        getReview: {
          ...state.getReview,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // Clear review data.
    case classifiedAction.CLEAR_REVIEW:
      return {
        ...state,
        getReview: {
          classified: undefined,
          is_lock: false,
          message: { ...DEFAULT_MSG }
        }
      };

    // Classified errors.
    case classifiedAction.getClassifiedErrors.SUCCESS:
      return { ...state, classifiedErrors: resp };
    case classifiedAction.getClassifiedErrors.FAILURE:
      return { ...state, classifiedErrors: null };
    case classifiedAction.getClassifiedsWaitForReview.REQUEST: {
      return {
        ...state,
        getClassifiedsWaitForReview: {
          ...state.getClassifiedsWaitForReview,
          items: []
        },
        loading: true
      };
    }
    case classifiedAction.getClassifiedsWaitForReview.SUCCESS: {
      let items = [];
      let total = 0;
      let pageInfo = { page: 0, pageCount: 0 };

      // Api trả về {} khi k có tin chờ duyệt.
      if (Object.keys(resp).length !== 0) {
        items = resp.items;
        total = resp.total;
        pageInfo = getPageInfo(p.offset, 20, total);
        addIndex(items, parseInt(p.offset));
      }

      return {
        ...state,
        getClassifiedsWaitForReview: {
          ...state.getClassifiedsWaitForReview,
          items,
          total,
          ...pageInfo
        },
        loading: false
      };
    }
    case classifiedAction.getClassifiedsWaitForReview.FAILURE: {
      return {
        ...initialState,
        open: true,
        getClassifiedsWaitForReview: {
          ...state.getClassifiedsWaitForReview,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        },
        loading: false
      };
    }

    case classifiedAction.updateUpSchedule.REQUEST: {
      return {
        ...state,
        loading: true,
        message: null
      };
    }

    case classifiedAction.updateUpSchedule.SUCCESS: {
      return {
        ...state,
        result: { ...p },
        loading: false,
        open: true,
        refesh: true,
        message: {
          type: 'success',
          content: resp.message
        }
      };
    }

    case classifiedAction.updateUpSchedule.FAILURE: {
      return {
        ...state,
        loading: false,
        open: true,
        message: {
          type: 'error',
          content: action.error.message
        }
      };
    }

    //getServiceHistory
    case classifiedAction.getServiceHistory.REQUEST: {
      return {
        ...state,
        getServiceHistory: {
          ...state.getServiceHistory,
          items: [],
          loading: true
        }
      };
    }
    case classifiedAction.getServiceHistory.SUCCESS: {
      let { items, total } = resp;
      let pageInfo = getPageInfo(p.offset, p.limit, total);
      addIndex(items, parseInt(p.offset));
      return {
        ...state,
        getServiceHistory: {
          ...state.getServiceHistory,
          items,
          total: total,

          ...pageInfo,
          loading: false
        }
      };
    }
    case classifiedAction.getServiceHistory.FAILURE: {
      return {
        ...initialState,
        open: true,
        getServiceHistory: {
          ...state.getServiceHistory,
          message: { type: 'error', content: action.error?.message },
          loading: false
        }
      };
    }

    case classifiedAction.queueUpdateClassifiedService.REQUEST: {
      return {
        ...state,
        queueUpdateClassifiedService: {
          ...state.queueUpdateClassifiedService,
          loading: true
        }
      };
    }

    case classifiedAction.queueUpdateClassifiedService.SUCCESS: {
      return {
        ...state,
        queueUpdateClassifiedService: {
          loading: false,
          message: { type: 'success', content: 'Cập nhật dịch vụ thành công' }
        }
      };
    }

    case classifiedAction.queueUpdateClassifiedService.FAILURE: {
      return {
        ...initialState,
        queueUpdateClassifiedService: {
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };
    }

    case classifiedAction.CLEAR_ALL_GET_SERVICE_HISTORY:
      return {
        ...state,
        getServiceHistory: {
          loading: false,
          pageCount: 0,
          items: [],
          message: { ...DEFAULT_MSG }
        }
      };

    case classifiedAction.getLatestClassifieds.REQUEST:
      return {
        ...state,
        getLatestClassifieds: []
      };

    case classifiedAction.getLatestClassifieds.SUCCESS:
      return {
        ...state,
        getLatestClassifieds: resp
      };

    case classifiedAction.getLatestClassifieds.FAILURE:
      return {
        ...state
      };

    case classifiedAction.getUpHistories.REQUEST: {
      return { ...state, upHistories: {} };
    }
    case classifiedAction.getUpHistories.SUCCESS: {
      return { ...state, upHistories: resp };
    }
    // Tin tuyển dụng
    case classifiedAction.getClassifiedsRecruitmentNews.REQUEST: {
      return {
        ...state,
        getClassifiedsRecruitmentNews: {
          ...state.getClassifiedsRecruitmentNews,
          items: []
        },
        loading: true
      };
    }
    case classifiedAction.getClassifiedsRecruitmentNews.SUCCESS: {
      let items = [];
      let total = 0;
      let pageInfo = { page: 0, pageCount: 0 };

      // Api trả về {} khi k có tin chờ duyệt.
      if (Object.keys(resp).length !== 0) {
        items = resp.items;
        total = resp.total;
        pageInfo = getPageInfo(p.offset, 20, total);
        addIndex(items, parseInt(p.offset));
      }

      return {
        ...state,
        getClassifiedsRecruitmentNews: {
          ...state.getClassifiedsRecruitmentNews,
          items,
          total,
          ...pageInfo
        },
        loading: false
      };
    }
    case classifiedAction.getClassifiedsRecruitmentNews.FAILURE: {
      return {
        ...initialState,
        open: true,
        getClassifiedsRecruitmentNews: {
          ...state.getClassifiedsRecruitmentNews,
          message: { type: MSG_TYPES.ERROR, content: action.error.message }
        },
        loading: false
      };
    }

    // GetClassifiedTotal.
    case classifiedAction.getClassifiedTotal.REQUEST: {
      return {
        ...state,
        getClassifiedTotal: {
          ...state.getClassifiedTotal
        },
        loading: true
      };
    }

    case classifiedAction.getClassifiedTotal.SUCCESS: {
      const { total } = resp;
      return {
        ...state,
        getClassifiedTotal: {
          ...state.getClassifiedTotal,
          total: total
        },
        loading: false
      };
    }

    case classifiedAction.getClassifiedTotal.FAILURE: {
      return {
        ...state,
        loading: false
      };
    }

    // GetClassifiedItems.
    case classifiedAction.getClassifiedItems.REQUEST: {
      return {
        ...state,
        getClassifiedItems: {
          ...state.getClassifiedItems,
          items: [],
          message: { ...DEFAULT_MSG }
        },
        loading: true
      };
    }

    case classifiedAction.getClassifiedItems.SUCCESS: {
      const { items } = resp;
      const results = items.map((item, index) => ({
        ...item,
        index: p.offset + index + 1
      }));
      return {
        ...state,
        getClassifiedItems: {
          ...state.getClassifiedItems,
          items: results
        },
        loading: false
      };
    }

    case classifiedAction.getClassifiedItems.FAILURE: {
      return {
        ...state,
        getClassifiedItems: {
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        },
        loading: false
      };
    }

    // POST (addClassfiedsLivestream)
    case classifiedAction.addClassifiedsLivestream.REQUEST: {
      return {
        ...state,
        classifiedsLivestream: {
          message: { ...DEFAULT_MSG },
          loading: true
        }
      };
    }

    case classifiedAction.addClassifiedsLivestream.SUCCESS: {
      return {
        ...state,
        classifiedsLivestream: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    }

    case classifiedAction.addClassifiedsLivestream.FAILURE:
      return {
        ...state,
        classifiedsLivestream: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    case classifiedAction.CLEAN_ADD_CLASSIFIEDS_LIVESTREAM:
      return {
        ...state,
        classifiedsLivestream: {
          ...state.classifiedsLivestream,
          message: { ...DEFAULT_MSG }
        }
      };

    default:
      return state;
  }
}

export default classifiedReducer;
