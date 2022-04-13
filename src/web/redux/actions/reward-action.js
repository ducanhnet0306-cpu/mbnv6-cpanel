import { rewardServices } from 'services/reward-services';
import { takeEvery } from 'redux-saga/effects';
import { createRequestTypes, utilAction, action } from '.';
export const rewardAction = {
  CLEAR_ALL_GET_REWARDS: 'REWARDS_CLEAR_ALL_GET_REWARDS',
  clearAllGetRewards: () => action(rewardAction.CLEAR_ALL_GET_REWARDS),
  getRewards: { ...createRequestTypes('REWARD_GET_REWARDS') },
  publishReward: { ...createRequestTypes('REWARD_PUBLISH_REWARD') },

  saga: {
    *watchAll() {
      const saga = rewardAction.saga;
      const items = [saga.watchGetRewards, saga.watchPublishReward];

      yield utilAction.watchAll(items);
    },

    *watchGetRewards() {
      yield takeEvery(rewardAction.getRewards.REQUEST, getRewards);
    },
    *watchPublishReward() {
      yield takeEvery(rewardAction.publishReward.REQUEST, publishReward);
    }
  }
};
const getRewards = utilAction.bind(
  rewardAction.getRewards,
  rewardServices.getRewards
);

const publishReward = utilAction.bind(
  rewardAction.publishReward,
  rewardServices.publishReward
);
