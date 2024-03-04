import { jobseekerReviewAction } from 'redux/actions';
import { DEFAULT_MSG, MSG_TYPES } from 'utils';
export const jobseekerInfo = {
  user_id: 1,
  phone: '0795815992',
  full_name: 'Minh Châu nè!',
  email: 'chau@gmail.com',
  avatar: 'https://i.postimg.cc/NLnvH4hx/SonTung.png',
  skills: 'Skilll nè',
  experiences: [
    { company_name: 'Company 1', description: 'description 1' },
    { company_name: 'Company 2', description: 'description 2' }
  ],
  review_data: {}
};

export const errorListing = {
  review_text_error: [
    {
      id: 1200,
      name: 'Chèn số điện thoại, email trong phần có thể nhập text của hồ sơ'
    },
    {
      id: 1201,
      name: 'Nội dung nhạy cảm, không mang mục đích ứng tuyển gây ảnh hưởng xấu đến thương hiệu Vieclam.net'
    },
    {
      id: 1203,
      name: 'Nội dung spam, không có ý nghĩa, không liên quan đến mục đích tìm việc '
    },
    { id: 1204, name: 'Lý do khác' }
  ],
  review_image_error: [
    {
      id: 1100,
      name: 'Hình ảnh gây tác động tiêu cực đến thương hiệu Vieclam.net'
    },
    {
      id: 1101,
      name: 'Hình ảnh chứa text như: số điện thoại, địa chỉ email, website, nội dung quảng cáo, nội dung chính trị, nội dung tôn giáo...'
    },
    { id: 1102, name: 'Lý do khác' }
  ]
};

export const initialState = {
  jobseeker: {},
  configErrors: {},
  review: { loading: false, message: { ...DEFAULT_MSG } }
};

function jobseekerReviewReducer(state = initialState, action) {
  let { type, response, error } = action;
  let p = action.p;
  switch (type) {
    /* GetDetail */
    case jobseekerReviewAction.getJobseeker.REQUEST:
      return {
        ...state,
        jobseeker: {}
      };
    case jobseekerReviewAction.getJobseeker.SUCCESS: {
      return {
        ...state,
        jobseeker: response
      };
    }
    case jobseekerReviewAction.getJobseeker.FAILURE: {
      return {
        ...state,
        jobseeker: jobseekerInfo
      };
    }
    /* Get Config of errors */
    case jobseekerReviewAction.getListOfConfig.REQUEST:
      return {
        ...state,
        configErrors: {}
      };
    case jobseekerReviewAction.getListOfConfig.SUCCESS: {
      return {
        ...state,
        configErrors: response
      };
    }
    case jobseekerReviewAction.getListOfConfig.FAILURE: {
      return {
        ...state,
        configErrors: errorListing
      };
    }

    /* Review jobseeker  */
    case jobseekerReviewAction.reviewJobseeker.REQUEST:
      return {
        ...state,
        review: { loading: true, message: { ...DEFAULT_MSG } }
      };
    case jobseekerReviewAction.reviewJobseeker.SUCCESS: {
      return {
        ...state,
        review: {
          loading: false,
          message: {
            type: MSG_TYPES.SUCCESS,
            content: response?.message
          }
        }
      };
    }
    case jobseekerReviewAction.reviewJobseeker.FAILURE: {
      return {
        ...state,
        review: {
          loading: false,
          message: { type: MSG_TYPES.ERROR, content: error?.message }
        }
      };
    }

    case jobseekerReviewAction.CLEAN_MESSAGE_REVIEW: {
      return {
        ...state,
        review: {
          ...state.review,
          message: { ...DEFAULT_MSG }
        }
      };
    }
    default:
      return state;
  }
}
export default jobseekerReviewReducer;
