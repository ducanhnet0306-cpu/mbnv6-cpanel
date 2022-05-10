import { rewardRuleAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';

const apiState = { loading: false, message: { ...DEFAULT_MSG } };

const initialState = {
  getRewardRulesAll: {
    rewardRulesAll: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  getRewardRule: { rewardRule: undefined, message: { ...DEFAULT_MSG } },

  getRewardRules: {
    ...apiState,
    name: '',
    site_id: 1,
    status: 1,
    results: {
      items: [],
      total: 0,
      page: 0,
      pageCount: 0
    },
    onDelete: false
  },

  setDisplayRewardRule: {
    ...apiState
  },

  /** Item chung cho Add/Modify. */
  modifyRewardRule: { loading: false, message: { ...DEFAULT_MSG } },
  onToggle: false
};
export default function rewardRuleReducer(state = initialState, action) {
  const resp = action.response || {};
  const { type, error, response, p } = action;

  switch (action.type) {
    //Get ALL.
    case rewardRuleAction.getRewardRulesAll.REQUEST:
      return {
        ...state,
        getRewardRulesAll: {
          rewardRulesAll: [],
          loading: true
        }
      };

    case rewardRuleAction.getRewardRulesAll.SUCCESS:
      return {
        ...state,
        getRewardRulesAll: {
          rewardRulesAll: resp,
          loading: false
        }
      };

    case rewardRuleAction.getRewardRulesAll.FAILURE:
      return {
        ...state,
        getRewardRulesAll: {
          loading: false,
          message: { type: 'error', content: action.error.message }
        }
      };

    // Clear reward rule.
    case rewardRuleAction.CLEAR_ALL_MODIFY_REWARD_RULE:
      return {
        ...state,
        getRewardRule: { rewardRule: undefined, message: { ...DEFAULT_MSG } },
        modifyRewardRule: { loading: false, message: { ...DEFAULT_MSG } }
      };

    // Get reward rule.
    case rewardRuleAction.getRewardRule.REQUEST:
      return {
        ...state,
        getRewardRule: { rewardRule: undefined, message: { ...DEFAULT_MSG } }
      };
    case rewardRuleAction.getRewardRule.SUCCESS:
      return {
        ...state,
        getRewardRule: { ...state.getRewardRule, rewardRule: resp }
      };
    case rewardRuleAction.getRewardRule.FAILURE:
      return {
        ...state,
        getRewardRule: {
          ...state.getRewardRule,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    // GET (reward rules).
    case rewardRuleAction.getRewardRules.REQUEST: {
      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          ...apiState,
          name: action.name,
          site_id: action.site_id,
          status: action.status,
          loading: true
        }
      };
    }

    case rewardRuleAction.getRewardRules.SUCCESS: {
      let { total, items } = response;
      let pageInfo = getPageInfo(p.offset, 20, total);

      addIndex(items, p.offset);

      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          loading: false,
          results: {
            items: items,
            total: total,
            ...pageInfo
          },
          onDelete: false
        }
      };
    }

    case rewardRuleAction.getRewardRules.FAILURE: {
      return {
        ...state,
        getRewardRules: {
          ...apiState,
          results: {
            items: [],
            total: 0,
            page: 0,
            pageCount: 0
          },
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // PUT.
    case rewardRuleAction.setDisplayRewardRule.REQUEST: {
      return {
        ...state,
        setDisplayRewardRule: {
          ...apiState,
          loading: true
        }
      };
    }

    case rewardRuleAction.setDisplayRewardRule.SUCCESS: {
      return {
        ...state,
        setDisplayRewardRule: {
          ...apiState,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          }
        },
        onToggle: p.is_enabled !== undefined ? !state.onToggle : state.onToggle
      };
    }

    case rewardRuleAction.setDisplayRewardRule.FAILURE: {
      return {
        ...state,
        setDisplayRewardRule: {
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          }
        }
      };
    }

    // DELETE.
    case rewardRuleAction.deleteRewardRule.REQUEST: {
      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          loading: true
        }
      };
    }

    case rewardRuleAction.deleteRewardRule.SUCCESS: {
      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response.message
          },
          onDelete: !state.onDelete
        }
      };
    }

    case rewardRuleAction.deleteRewardRule.FAILURE: {
      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          ...apiState,
          message: {
            type: MSG_TYPES.ERROR,
            content: error.message
          },
          onDelete: !state.onDelete
        }
      };
    }

    // Modify reward rule (Add/Update).
    case rewardRuleAction.addRewardRule.REQUEST:
    case rewardRuleAction.updateRewardRule.REQUEST:
      return {
        ...state,
        modifyRewardRule: {
          loading: true,
          message: { ...DEFAULT_MSG }
        }
      };
    case rewardRuleAction.addRewardRule.SUCCESS:
    case rewardRuleAction.updateRewardRule.SUCCESS:
      return {
        ...state,
        modifyRewardRule: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    case rewardRuleAction.addRewardRule.FAILURE:
    case rewardRuleAction.updateRewardRule.FAILURE:
      return {
        ...state,
        modifyRewardRule: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: action.error?.message }
        }
      };

    default:
      return state;
  }
}
