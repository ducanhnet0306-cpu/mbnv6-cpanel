import { takeEvery } from 'redux-saga/effects';
import { rewardRuleServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const rewardRuleAction = {
  CLEAR_ALL_GET_REWARD_RULES: 'REWARD_RULES_GET_ALL_REWARD_RULES',
  clearAllGetRewardRulesAll: () =>
    action(rewardRuleAction.CLEAR_ALL_GET_REWARD_RULES),
  getRewardRulesAll: { ...createRequestTypes('REWARD_RULES_GET_ALL') },
  addRewardRule: { ...createRequestTypes('REWARD_RULE_ADD') },
  getRewardRule: { ...createRequestTypes('REWARD_RULE_GET_REWARD_RULE') },
  updateRewardRule: { ...createRequestTypes('REWARD_RULE_UPDATE') },
  CLEAR_ALL_MODIFY_REWARD_RULE: 'REWARD_RULE_CLEAR_ALL_MODIFY_REWARD_RULE',
  clearAllModifyRewardRule: () =>
    action(rewardRuleAction.CLEAR_ALL_MODIFY_REWARD_RULE),

  saga: {
    *watchAll() {
      const saga = rewardRuleAction.saga;
      const items = [
        saga.watchGetRewardRulesAll,
        saga.watchGetRewardRule,
        saga.watchAddRewardRule,
        saga.watchUpdateRewardRule
      ];

      yield utilAction.watchAll(items);
    },
    *watchGetRewardRulesAll() {
      yield takeEvery(
        rewardRuleAction.getRewardRulesAll.REQUEST,
        getRewardRulesAll
      );
    },

    *watchAddRewardRule() {
      yield takeEvery(rewardRuleAction.addRewardRule.REQUEST, addRewardRule);
    },

    *watchGetRewardRule() {
      yield takeEvery(rewardRuleAction.getRewardRule.REQUEST, getRewardRule);
    },

    *watchUpdateRewardRule() {
      yield takeEvery(
        rewardRuleAction.updateRewardRule.REQUEST,
        updateRewardRule
      );
    }
  }
};
const getRewardRulesAll = utilAction.bind(
  rewardRuleAction.getRewardRulesAll,
  rewardRuleServices.getRewardRulesAll
);

const addRewardRule = utilAction.bind(
  rewardRuleAction.addRewardRule,
  rewardRuleServices.addRewardRule
);

const updateRewardRule = utilAction.bind(
  rewardRuleAction.updateRewardRule,
  rewardRuleServices.updateRewardRule
);

const getRewardRule = utilAction.bind(
  rewardRuleAction.getRewardRule,
  rewardRuleServices.getRewardRule
);
