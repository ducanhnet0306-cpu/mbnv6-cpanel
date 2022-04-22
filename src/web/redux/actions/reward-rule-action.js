import { takeEvery } from 'redux-saga/effects';
import { rewardRuleServices } from 'services';
import { createRequestTypes, utilAction, action } from '.';

export const rewardRuleAction = {
  CLEAR_ALL_GET_REWARD_RULES: 'REWARD_RULES_GET_ALL_REWARD_RULES',
  clearAllGetRewardRulesAll: () =>
    action(rewardRuleAction.CLEAR_ALL_GET_REWARD_RULES),
  getRewardRulesAll: { ...createRequestTypes('REWARD_RULES_GET_ALL') },

  saga: {
    *watchAll() {
      const saga = rewardRuleAction.saga;
      const items = [saga.watchGetRewardRulesAll];

      yield utilAction.watchAll(items);
    },
    *watchGetRewardRulesAll() {
      yield takeEvery(
        rewardRuleAction.getRewardRulesAll.REQUEST,
        getRewardRulesAll
      );
    }
  }
};
const getRewardRulesAll = utilAction.bind(
  rewardRuleAction.getRewardRulesAll,
  rewardRuleServices.getRewardRulesAll
);
