import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { jobseekerReviewServices } from 'services';

const type = 'JOBSEEKER_REVIEW';

export const jobseekerReviewAction = {
  /* Get listing */
  getJobseeker: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },

  /* Get List Error review */
  getListOfConfig: {
    ...createRequestTypes(`${type}_GET_CONFIG`)
  },

  /* Review Jobseeker */
  reviewJobseeker: {
    ...createRequestTypes(`${type}_REVIEW_JOBSEEKER`)
  },
  CLEAN_MESSAGE_REVIEW: `${type}_CLEAN_MESSAGE_REVIEW`,
  cleanMessageReview: () => action(jobseekerReviewAction.CLEAN_MESSAGE_REVIEW),

  saga: {
    *watchAll() {
      const saga = jobseekerReviewAction.saga;
      const items = [
        saga.watchGetJobseeker,
        saga.watchGetListOfConfig,
        saga.watchReviewJobseeker
      ];
      yield utilAction.watchAll(items);
    },
    *watchGetJobseeker() {
      yield takeEvery(jobseekerReviewAction.getJobseeker.REQUEST, getJobseeker);
    },
    *watchGetListOfConfig() {
      yield takeEvery(
        jobseekerReviewAction.getListOfConfig.REQUEST,
        getListOfConfig
      );
    },
    *watchReviewJobseeker() {
      yield takeEvery(
        jobseekerReviewAction.reviewJobseeker.REQUEST,
        reviewJobseeker
      );
    }
  }
};

const getJobseeker = utilAction.bind(
  jobseekerReviewAction.getJobseeker,
  jobseekerReviewServices.getJobseeker
);

const getListOfConfig = utilAction.bind(
  jobseekerReviewAction.getListOfConfig,
  jobseekerReviewServices.getConfig
);

const reviewJobseeker = utilAction.bind(
  jobseekerReviewAction.reviewJobseeker,
  jobseekerReviewServices.reviewJobseeker
);
