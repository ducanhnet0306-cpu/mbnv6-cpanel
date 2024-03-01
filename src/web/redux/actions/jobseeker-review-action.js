import { takeEvery } from 'redux-saga/effects';
import { utilAction, createRequestTypes, action } from '.';
import { jobseekerReviewServices } from 'services';

const type = 'JOBSEEKER_REVIEW';

export const jobseekerReviewAction = {
  /* Get listing */
  getJobseeker: {
    ...createRequestTypes(`${type}_GET_LISTING`)
  },

  saga: {
    *watchAll() {
      const saga = jobseekerReviewAction.saga;
      const items = [saga.watchGetJobseeker];
      yield utilAction.watchAll(items);
    },
    *watchGetJobseeker() {
      yield takeEvery(jobseekerReviewAction.getJobseeker.REQUEST, getJobseeker);
    }
  }
};

const getJobseeker = utilAction.bind(
  jobseekerReviewAction.getJobseeker,
  jobseekerReviewServices.getJobseeker
);
