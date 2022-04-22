import { rewardRuleAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';

const initialState = {
  getRewardRulesAll: {
    rewardRulesAll: [],
    loading: false,
    message: { ...DEFAULT_MSG }
  },
  getRewardRule: { rewardRule: undefined, message: { ...DEFAULT_MSG } },
  /** Item chung cho Add/Modify. */
  modifyRewardRule: { loading: false, message: { ...DEFAULT_MSG } }
};
export default function rewardRuleReducer(state = initialState, action) {
  const resp = action.response || {};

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
