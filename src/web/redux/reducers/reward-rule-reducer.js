import { rewardRuleAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES, addIndex, getPageInfo } from 'utils';

const initialState = {
  getRewardRulesAll: {
    rewardRulesAll: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  getRewardRule: { rewardRule: undefined, message: { ...DEFAULT_MSG } },

  getRewardRules: {
    loading: false,
    rewardRules: [],
    message: { ...DEFAULT_MSG },
    pageCount: 0,
    total: 0
  },
  deleteRewardRule: { loading: false, message: { ...DEFAULT_MSG } },
  setDisplayRewardRule: { loading: false, message: { ...DEFAULT_MSG } },

  /** Item chung cho Add/Modify. */
  modifyRewardRule: { loading: false, message: { ...DEFAULT_MSG } },
  onToggle: false
};
export default function rewardRuleReducer(state = initialState, action) {
  const resp = action.response || {};
  const { error, response, p } = action;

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
          loading: true,
          rewardRules: [],
          message: { ...DEFAULT_MSG },
          pageCount: 0,
          total: 0
        }
      };
    }

    case rewardRuleAction.getRewardRules.SUCCESS: {
      let { total, items } = resp;
      let pageInfo = getPageInfo(p.offset, p.limit, total);
      const rewardRules = items.map((rewardRule, index) => ({
        ...rewardRule,
        index: p.offset + index + 1
      }));

      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          loading: false,
          rewardRules,
          pageCount: pageInfo.pageCount,
          total
        }
      };
    }

    case rewardRuleAction.getRewardRules.FAILURE: {
      return {
        ...state,
        getRewardRules: {
          ...state.getRewardRules,
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // PUT.
    case rewardRuleAction.setDisplayRewardRule.REQUEST: {
      return {
        ...state,
        setDisplayRewardRule: { loading: true, message: { ...DEFAULT_MSG } }
      };
    }

    case rewardRuleAction.setDisplayRewardRule.SUCCESS: {
      return {
        ...state,
        setDisplayRewardRule: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    }

    case rewardRuleAction.setDisplayRewardRule.FAILURE: {
      return {
        ...state,
        setDisplayRewardRule: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error.message }
        }
      };
    }

    // DELETE.
    case rewardRuleAction.deleteRewardRule.REQUEST: {
      return {
        ...state,
        deleteRewardRule: { loading: true, message: { ...DEFAULT_MSG } }
      };
    }

    case rewardRuleAction.deleteRewardRule.SUCCESS: {
      return {
        ...state,
        deleteRewardRule: {
          loading: false,
          message: { type: MSG_TYPES.SUCCESS, content: resp.message }
        }
      };
    }

    case rewardRuleAction.deleteRewardRule.FAILURE: {
      return {
        ...state,
        deleteRewardRule: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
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

    // Reset state.
    case rewardRuleAction.CLEAR_ALL_GET_REWARD_RULES:
      return {
        ...state,
        getRewardRules: {
          loading: false,
          message: { ...DEFAULT_MSG },
          rewardRules: [],
          pageCount: 0
        },
        deleteRewardRule: { loading: false, message: { ...DEFAULT_MSG } },
        setDisplayRewardRule: { loading: false, message: { ...DEFAULT_MSG } }
      };

    default:
      return state;
  }
}
