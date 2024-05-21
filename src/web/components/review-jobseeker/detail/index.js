import {
  Checkbox,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack
} from '@mui/material';
import {
  V2BackdropLoading,
  V2Input,
  V2Textarea,
  V2TitlePage
} from 'components/v2/common';
import { V2Box, V2Page, V2TopPage } from 'components/v2/layout';
import React, { useEffect, useMemo, useState } from 'react';
import {
  CssButtonConform,
  CssContentExperience,
  CssContentInfo,
  CssContentTitle,
  CssStackError,
  CssSubTitle,
  CssTitle,
  CssTittle,
  CssToError,
  ImageListing,
  ImageWrapperListing,
  WarperTitle
} from '../style';
import { useIsMobile } from 'hooks';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import V2CustomButton from 'components/v2/common/custom-button';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse, stringify } from 'query-string';
import { cityAction, jobseekerReviewAction } from 'redux/actions';
import { toast } from 'react-toastify';
import { MSG_TYPES, ReviewJobseekerStatus } from 'utils';
import ModalInfo from './modal';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 550, background: 'white' };
const defaultInput = { width: 326, background: 'white', height: 40 };
const defaultSxLeft = { width: 443, background: 'white' };
const minWidth = 350;

const InputType = {
  input: 'input',
  fieldArray: 'field_array'
};

const RadioValue = {
  APPROVED: 'is_approved',
  REJECT: 'approve'
};
/* define list error */
const ListName = {
  /* Tên */
  NAME: 'full_name',
  /* Mô tả năng lực bản thân */
  SKILLS: 'skills',
  /* Công ty cũ */
  EXPERIENCES: 'experiences',
  /* Ảnh đaị diện */
  AVATAR: 'avatar'
};

const RadioSelected = [
  { value: RadioValue.APPROVED, label: 'Duyệt hồ sơ' },
  { value: RadioValue.REJECT, label: 'Không duyệt hồ sơ' }
];

const experiencesForm = {
  company_name: '',
  description: ''
};
const defaultValues = {
  is_approve: '',
  full_name: '',
  avatar: '',
  skills: '',
  experiences: [experiencesForm]
};

const ReviewJobSeekerDetail = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const dispatch = useDispatch();
  const {
    jobseeker,
    configErrors,
    review: { loading, message },
    nextReview: { message: messageNext, idNext }
  } = useSelector(state => state.jobseekerReview);

  const [errorsName, setErrorsName] = useState([]);
  const [errorsAvatar, setErrorsAvatar] = useState([]);
  const [errorsSkill, setErrorsSkill] = useState([]);
  const [errorsOldComp, setErrorsOldComp] = useState([]);
  const [errorCurrent, setErrorCurrent] = useState('');
  const [fieldArrayConfig, setFieldArrayConfig] = useState({
    index: null,
    field: null
  });
  /* disable button */

  const [errorData, setErrorData] = useState({});
  const [modalInfo, setModalInfo] = useState(false);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  const { fields } = useFieldArray({
    control,
    name: 'experiences'
  });

  const reviewStatus = watch('is_approve');

  const listValues = [
    {
      key: ListName.NAME,
      value: errorsName,
      setArray: value => setErrorsName(value)
    },
    {
      key: ListName.AVATAR,
      value: errorsAvatar,
      setArray: value => setErrorsAvatar(value)
    },
    {
      key: ListName.SKILLS,
      value: errorsSkill,
      setArray: value => setErrorsSkill(value)
    },

    {
      key: ListName.EXPERIENCES,
      value: errorsOldComp,
      setArray: value => setErrorsOldComp(value),
      setFieldArrayConfig,
      type: InputType.fieldArray
    }
  ];

  /* Get id jobseeker  */
  let { id: reviewId } = parse(location.hash);

  useEffect(() => {
    if (reviewId) {
      getJobseekerInfo();
    }
  }, [reviewId]);

  //   Message  Review
  useEffect(() => {
    if (message?.content) {
      const { type, content } = message;
      toast(content, { type });
      dispatch(jobseekerReviewAction.cleanMessageReview());
      if (message.type === MSG_TYPES.SUCCESS) {
        /* get next review jobseeker */
        const params = getLocationHash();
        getNextReviewJobseeker(params);
      }
    }
  }, [message]);

  //   Message  Next Review
  useEffect(() => {
    if (messageNext?.content) {
      const { type, content } = messageNext;
      toast(content, { type });
      dispatch(jobseekerReviewAction.cleanMessageReviewNext());
    }
    if (idNext !== 0) {
      reviewId = idNext;
      updateFilterHash(reviewId);
      dispatch(jobseekerReviewAction.cleanMessageReviewNext());
    }
  }, [messageNext, idNext]);

  useEffect(() => {
    if (watch('is_approve') === RadioValue.REJECT) {
      const haveErrorMess = checkReviewWithErrorMess();
      if (haveErrorMess) {
        initValueForJobseeker();
      }
    } else if (watch('is_approve') == RadioValue.APPROVED) {
      /*   Reset all Error if select Radio Approved */
      resetAllError();
    }
  }, [watch('is_approve')]);

  /* Set data for jobseeker  */
  useEffect(() => {
    initValueForJobseeker();

    const { process_state } = jobseeker;

    {
      process_state === ReviewJobseekerStatus.APPROVED
        ? setValue('is_approve', RadioValue.APPROVED)
        : process_state === ReviewJobseekerStatus.REJECT
        ? setValue('is_approve', RadioValue.REJECT)
        : setValue('is_approve', '');
    }
  }, [jobseeker, reviewId]);

  useEffect(() => {
    /* Get list of config  if Reject jobseeker*/
    dispatch(jobseekerReviewAction.getListOfConfig.request());
  }, []);

  useEffect(() => {
    dispatch(cityAction.getCitiesConfig.request());
  }, []);

  const updateFilterHash = idReview => {
    const paramsPath = getLocationHash();
    const path = { ...paramsPath, id: idReview };
    router.push(
      {
        pathname: '/review-jobseeker/detail',
        hash: stringify(path)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const getLocationHash = () => {
    const params = parse(location.hash);
    return params;
  };

  const getNextReviewJobseeker = params => {
    delete params?.id;
    dispatch(jobseekerReviewAction.getReviewNextJobseeker.request(params));
  };

  const initValueForJobseeker = () => {
    setValue('full_name', jobseeker?.full_name ?? '');
    setValue('avatar', jobseeker?.avatar ?? '');
    setValue('skills', jobseeker?.skills ?? '');
    setValue('experiences', jobseeker?.experiences ?? [experiencesForm]);
    setErrorDataWithErrorMess();
  };

  const setErrorDataWithErrorMess = () => {
    const { error_message_display } = jobseeker;

    let errorObject = {};
    listValues.map(item => {
      if (error_message_display?.hasOwnProperty(item.key)) {
        errorObject[item.key] = error_message_display[item.key];
      }
    });
    setErrorData(errorObject);
  };

  /**
   *
   * @returns true if have error_message_display
   */
  const checkReviewWithErrorMess = () => {
    const { error_message_display } = jobseeker;
    const result = listValues?.some(
      item =>
        error_message_display?.hasOwnProperty(item.key) &&
        error_message_display[`${item.key}`]?.length > 0
    );
    return result;
  };

  const getJobseekerInfo = () => {
    dispatch(jobseekerReviewAction.getJobseeker.request({ id: reviewId }));
  };

  const resetAllError = () => {
    setErrorsName([]);
    setErrorsAvatar([]);
    setErrorsSkill([]);
    setErrorsOldComp([]);
    setErrorCurrent([]);
    setErrorData({});
  };

  /*  Set list error for type selected*/
  const getErrorText = (type, config) => {
    setErrorCurrent(type);
    if (configErrors?.review_text_error?.length > 0) {
      const field = listValues.find(i => i.key == type);
      if (field) {
        const newList = changeDataErrors(configErrors.review_text_error);
        const errorDesCurrent = errorData[type];
        if (field.type === InputType.fieldArray) {
          if (errorDesCurrent?.length > 0) {
            //error type index don't exist
            if (config.index >= errorDesCurrent.length) {
              field.setArray(newList);
            } else {
              const errorAtIndex = errorDesCurrent[config.index];
              const errors = errorAtIndex[config.field];
              if (errors?.length > 0) {
                const listCompared = getListCompareWithErrorData(
                  newList,
                  errors
                );
                field.setArray(listCompared);
              } else {
                field.setArray(newList);
              }
            }
          } else {
            field.setArray(newList);
          }
        } else {
          if (errorDesCurrent?.length > 0) {
            const listCompared = getListCompareWithErrorData(
              newList,
              errorDesCurrent
            );
            field.setArray(listCompared);
          } else {
            field.setArray(newList);
          }
        }
      }
    }
  };

  const getImageError = type => {
    setErrorCurrent(type);
    const newList = changeDataErrors(configErrors.review_image_error);
    const errorDesCurrent = errorData[type];
    if (errorDesCurrent?.length > 0) {
      const listCompared = getListCompareWithErrorData(
        newList,
        errorDesCurrent
      );
      setErrorsAvatar(listCompared);
    } else {
      setErrorsAvatar(newList);
    }
  };

  /**
   *
   * @param {*} arrayByType by type error
   * @param {*} array type error data
   * @returns
   */
  const getListCompareWithErrorData = (arrayByType, array) => {
    const listCompare = arrayByType?.map(item => {
      const hadId = array?.filter(i => item && item?.id === i?.id);
      return hadId.length > 0
        ? {
            ...item,
            isSelect: true,
            desc: hadId[0]?.desc ? hadId[0]?.desc : ''
          }
        : item;
    });
    return listCompare;
  };

  const changeDataErrors = list => {
    const newList = list?.map((i, index) => {
      return { ...i, isSelect: false, index: index + 1, desc: '' };
    });
    return newList;
  };

  /* Handle checked change checked for list */
  const handleChange = event => {
    const id = +event.target.name;
    const checked = event.target.checked;

    listValues.forEach(item => {
      if (item.key === errorCurrent) {
        const changeList = getItemChecked(item.value, id, checked);
        item.setArray(changeList);
      }
    });
  };

  /**
   *
   * @param {*} array list error current
   * @param {*} id
   * @param {*} check
   * @returns
   */
  const getItemChecked = (array, id, check) => {
    const item = array?.map(i => {
      return i.id === id ? { ...i, isSelect: check } : i;
    });
    return item;
  };

  /* Change value for desc of error */
  const handelChangeDesc = e => {
    const id = e.target.name;
    const value = e.target.value;
    const field = listValues.find(i => i.key === errorCurrent);
    if (field) {
      const changeList = getItemDesc(field.value, +id, value);
      field.setArray(changeList);
    }
  };

  /**
   *
   * @param {*} array array error current
   * @param {*} id
   * @param {*} value
   * @returns
   */
  const getItemDesc = (array, id, value) => {
    const item = array?.map(i => {
      return i.id === id ? { ...i, desc: value ? value : '' } : i;
    });
    return item;
  };

  const handleConform = () => {
    actionConfig();
    setErrorCurrent('');
  };

  const actionConfig = () => {
    const field = listValues.find(i => i.key === errorCurrent);

    if (field) {
      const newList = resetForConform(field.value);
      // Field array set data/error khác với input còn lại.
      if (field.type === InputType.fieldArray) {
        let fieldArray = errorData[errorCurrent];
        if (!fieldArray) {
          fieldArray = [];
        }
        const finalErrors = errorsOldComp.filter(i => i.isSelect);
        if (fieldArray && fieldArrayConfig.index >= 0) {
          const errorByIndex = fieldArray[fieldArrayConfig.index];
          if (!errorByIndex) {
            fieldArray[fieldArrayConfig.index] = {};
          }
          fieldArray[fieldArrayConfig.index][fieldArrayConfig.field] =
            finalErrors;
          setErrorData({ ...errorData, [errorCurrent]: fieldArray });
        }
      } else {
        if (errorData[`${errorCurrent}`]?.length > 0) {
          const list = Array.from(new Set(newList.flat()));
          setErrorData({
            ...errorData,
            [errorCurrent]: list
          });
        } else {
          if (newList?.length > 0) {
            setErrorData({
              ...errorData,
              [errorCurrent]: newList
            });
          }
        }
        field.setArray([]);
      }
    }
  };
  /**
   *
   * @param {*} array array error current
   * @returns
   */
  const resetForConform = array => {
    const errorItem = array?.filter(i => i.isSelect);
    const newList = errorItem?.map(i => {
      return { id: i.id, name: i.name, desc: i.desc };
    });
    return newList;
  };

  const handleReview = () => {
    const is_approve = watch('is_approve') === RadioValue.APPROVED;
    let params = {
      id: +reviewId,
      is_approve
    };
    {
      is_approve
        ? (params = { ...params })
        : (params = { ...params, review_data: errorData });
    }
    dispatch(jobseekerReviewAction.reviewJobseeker.request(params));
    resetAllError();
  };

  const onBackPage = () => {
    let paramsPath = getLocationHash();
    delete paramsPath?.id;
    router.push(
      {
        pathname: '/review-jobseeker',
        hash: stringify(paramsPath)
      },
      undefined,
      {
        shallow: true
      }
    );
  };

  const handleOpenModalInfo = () => {
    setModalInfo(!modalInfo);
  };

  const nameContent = useMemo(() => {
    return (
      <Controller
        name="full_name"
        control={control}
        render={({ field }) => (
          <V2Input
            {...field}
            label=""
            disabled={true}
            ref={field.ref}
            sx={!isMobile ? defaultInput : defaultSx}
            size={defaultSize}
          />
        )}
      />
    );
  }, [watch('full_name'), isMobile]);

  const avatarContent = useMemo(() => {
    const { avatar } = jobseeker;
    return (
      <ImageWrapperListing isMobile={isMobile}>
        {avatar ? (
          <ImageListing src={avatar} />
        ) : (
          <ImageListing src="/images/default_avatar.png" />
        )}
      </ImageWrapperListing>
    );
  }, [watch('avatar'), isMobile]);

  const renderDescription = useMemo(() => {
    return (
      <Stack sx={{ width: !isMobile ? defaultSxMax.width : minWidth }}>
        <Controller
          name={'skills'}
          control={control}
          render={({ field }) => (
            <V2Textarea
              {...field}
              minRows={5}
              disabled={true}
              variant="outlined"
              width={!isMobile ? defaultSxMax.width : minWidth}
              sx={minWidth}
              // size={defaultSize}
            />
          )}
        />
      </Stack>
    );
  }, [watch('skills'), isMobile]);

  const renderOldComp = useMemo(() => {
    const position = listValues?.findIndex(
      ({ key }) => key === ListName.EXPERIENCES
    );
    const errorExp = errorData?.experiences;
    return (
      <>
        {fields.map((item, index) => {
          return (
            <CssContentExperience
              direction={'column'}
              alignItems="stretch"
              spacing={1}
              key={item.id}
            >
              <Stack
                direction={'row'}
                alignItems={'flex-start'}
                spacing={0.1}
                sx={{ width: !isMobile ? defaultSxMax.width : minWidth }}
              >
                <CssTittle>
                  <span>
                    {position + 1}.{index + 1}. Tên nơi làm việc cũ:
                  </span>
                </CssTittle>

                {reviewStatus === RadioValue.REJECT && (
                  <CssToError
                    onClick={() => {
                      const config = { index, field: 'company_name' };
                      getErrorText(ListName.EXPERIENCES, config);
                      setFieldArrayConfig(config);
                    }}
                    reApproved={
                      errorExp && errorExp[index]?.company_name?.length > 0
                    }
                  >
                    <Stack
                      sx={{
                        marginLeft: '4px',
                        marginTop: '2px'
                      }}
                    >
                      {errorExp && errorExp[index]?.company_name?.length > 0
                        ? 'Duyệt lại'
                        : 'Chọn lý do vi phạm'}
                    </Stack>
                  </CssToError>
                )}
              </Stack>
              <Stack alignItems={'flex-start'}>
                <Controller
                  name={`experiences.[${index}].company_name`}
                  control={control}
                  render={({ field }) => (
                    <V2Input
                      {...field}
                      label=""
                      disabled={true}
                      ref={field.ref}
                      sx={{ width: !isMobile ? defaultSxMax.width : minWidth }}
                      size={defaultSize}
                    />
                  )}
                />
              </Stack>
              {errorExp && (
                <>
                  {errorExp[index]?.company_name?.length > 0 && (
                    <CssStackError
                      sx={{ width: !isMobile ? defaultSxMax.width : minWidth }}
                    >
                      {errorExp[index]?.company_name?.map(
                        (err, idx) =>
                          err && (
                            <div
                              key={err.id || idx}
                              marginTop={'4px'}
                              sx={{ width: defaultSxMax.width }}
                            >
                              <Stack>
                                <p>
                                  {idx + 1}. {err.name}
                                </p>
                                <span>{err.desc}</span>
                              </Stack>
                            </div>
                          )
                      )}
                    </CssStackError>
                  )}
                </>
              )}

              <Stack direction={'row'} spacing={0.1}>
                <CssTittle>
                  {position + 1}.{index + 1}. Phụ trách công việc:
                </CssTittle>

                {reviewStatus === RadioValue.REJECT && (
                  <CssToError
                    onClick={() => {
                      const config = { index, field: 'description' };
                      getErrorText(ListName.EXPERIENCES, config);
                      setFieldArrayConfig(config);
                    }}
                    reApproved={
                      errorExp && errorExp[index]?.description?.length > 0
                    }
                  >
                    <Stack
                      sx={{
                        marginLeft: '4px',
                        marginTop: '2px'
                      }}
                    >
                      {errorExp && errorExp[index]?.description?.length > 0
                        ? 'Duyệt lại'
                        : 'Chọn lý do vi phạm'}
                    </Stack>
                  </CssToError>
                )}
              </Stack>

              <Stack alignItems={'flex-start'}>
                <Controller
                  key={item.id}
                  name={`experiences.[${index}].description`}
                  control={control}
                  render={({ field }) => (
                    <V2Input
                      {...field}
                      label=""
                      disabled={true}
                      ref={field.ref}
                      sx={{ width: !isMobile ? defaultSxMax.width : minWidth }}
                      size={defaultSize}
                    />
                  )}
                />
              </Stack>
              {errorExp && (
                <>
                  {errorExp[index]?.description?.length > 0 && (
                    <CssStackError
                      sx={{ width: !isMobile ? defaultSxMax.width : minWidth }}
                    >
                      {errorExp[index]?.description?.map(
                        (err, idx) =>
                          err && (
                            <div
                              key={err.id || idx}
                              marginTop={'4px'}
                              sx={{ width: defaultSxMax.width }}
                            >
                              <Stack>
                                <p>
                                  {idx + 1}. {err.name}
                                </p>
                                <span>{err.desc}</span>
                              </Stack>
                            </div>
                          )
                      )}
                    </CssStackError>
                  )}
                </>
              )}
            </CssContentExperience>
          );
        })}
      </>
    );
  }, [isMobile, errorData, listValues]);

  const formList = [
    {
      name: 'Tên ứng viên',
      content: <>{nameContent}</>,
      toError:
        errorData?.full_name?.length > 0 ? 'Duyệt lại' : 'Chọn lý do vi phạm',
      getError: () => getErrorText(ListName.NAME),
      isError: ListName.NAME,
      errors: errorsName,
      errorDesc: errorData?.full_name
    },
    {
      name: 'Ảnh đại diện',
      content: <>{avatarContent}</>,
      toError:
        errorData?.avatar?.length > 0 ? 'Duyệt lại' : 'Chọn lý do vi phạm',
      getError: () => getImageError(ListName.AVATAR),
      isError: ListName.AVATAR,
      errors: errorsAvatar,
      errorDesc: errorData?.avatar
    },
    {
      name: 'Mô tả năng lực bản thân',
      content: <>{renderDescription}</>,
      toError:
        errorData?.skills?.length > 0 ? 'Duyệt lại' : 'Chọn lý do vi phạm',
      getError: () => getErrorText(ListName.SKILLS),
      isError: ListName.SKILLS,
      errors: errorsSkill,
      errorDesc: errorData?.skills
    },
    {
      name: 'Mô tả việc làm cũ',
      type: InputType.fieldArray,
      content: <>{renderOldComp}</>,
      toError: null,
      getError: () => getErrorText(ListName.EXPERIENCES),
      isError: ListName.EXPERIENCES,
      errors: errorsOldComp,
      errorDesc: errorData?.experiences
    }
  ];

  const renderFormErrors = useMemo(() => {
    const newList = formList?.filter(i => i.isError === errorCurrent)[0];
    return (
      <>
        {watch('is_approve') === RadioValue.REJECT && (
          <>
            {newList?.errors?.length > 0 && (
              <>
                <CssTitle top={true}>Chọn lý do vi phạm</CssTitle>
                <Stack
                  alignItems={'flex-start'}
                  direction={'column'}
                  sx={{ width: !isMobile ? defaultSxLeft.width : minWidth }}
                >
                  {newList?.errors?.map((i, inx) => {
                    return (
                      <Stack
                        direction={'column'}
                        alignItems={'flex-start'}
                        spacing={1}
                      >
                        <FormControlLabel
                          key={inx}
                          sx={{ marginTop: '8px' }}
                          control={
                            <Checkbox
                              checked={i.isSelect}
                              onChange={handleChange}
                              inputProps={{ 'aria-label': 'controlled' }}
                              sx={{
                                '&.Mui-checked': { color: '#D14200' }
                              }}
                              name={i?.id}
                            />
                          }
                          label={i?.name}
                        />

                        {i.isSelect && (
                          <Controller
                            name={i?.desc}
                            control={control}
                            render={({ field }) => (
                              <V2Input
                                label="Mô tả"
                                value={i?.desc || ''}
                                onChange={handelChangeDesc}
                                name={i.id}
                                maxLength={70}
                                ref={field.ref}
                                sx={{ width: defaultSxLeft.width }}
                                size={defaultSize}
                              />
                            )}
                          />
                        )}
                      </Stack>
                    );
                  })}

                  <Stack
                    justifyContent={'end'}
                    alignItems={'end'}
                    sx={{ width: defaultSxLeft.width, paddingTop: '8px' }}
                  >
                    <CssButtonConform
                      variant="outlined"
                      color=""
                      onClick={handleConform}
                    >
                      Xác nhận
                    </CssButtonConform>
                  </Stack>
                </Stack>
              </>
            )}
          </>
        )}
      </>
    );
  }, [
    formList,
    errorsName,
    errorsAvatar,
    errorsSkill,
    errorsOldComp,
    configErrors,
    errorCurrent,
    watch('is_approve'),
    errorData
  ]);

  const renderButtonApproved = useMemo(() => {
    const checkButton = listValues.some(
      item => errorData[`${item.key}`]?.length > 0
    );

    return (
      <V2Box align="left">
        <Stack sx={{ width: !isMobile ? defaultSxLeft.width : minWidth }}>
          <V2CustomButton
            content={'Duyệt hoàn tất và tiếp tục'}
            size={defaultSize}
            disabled={
              watch('is_approve') === RadioValue.REJECT && checkButton
                ? false
                : watch('is_approve') === RadioValue.APPROVED
                ? false
                : true
            }
            sx={{
              width: '100%',
              '&.Mui-disabled': {
                backgroundColor: '#dadcdf'
              }
            }}
            onClick={handleReview}
          />
        </Stack>
      </V2Box>
    );
  }, [watch('is_approve'), errorData, jobseeker, isMobile]);

  return (
    <>
      <V2Page title="Duyệt hồ sơ ứng viên ">
        <V2BackdropLoading loading={loading} />
        <V2TopPage>
          <V2TitlePage
            description="Duyệt hồ sơ ứng viên"
            backPage={true}
            onBackPage={onBackPage}
          />
        </V2TopPage>
        <Stack direction={!isMobile ? 'row' : 'column'} spacing={1}>
          <V2Box align="left">
            <WarperTitle>
              <CssTitle>Chi tiết ứng viên</CssTitle>
              <span onClick={handleOpenModalInfo}>Xem chi tiết hồ sơ</span>
            </WarperTitle>

            <Stack direction="column" sx={{ marginTop: '10px' }}>
              {formList.map((item, index) => {
                return (
                  <CssContentInfo
                    key={index}
                    selected={errorCurrent === item.isError}
                  >
                    <Stack direction="column" sx={{ width: '100%' }}>
                      <Stack spacing={0.5} paddingBottom={'4px'}>
                        <CssContentTitle>
                          <CssSubTitle>
                            {`${index + 1}. ${item.name}`}:{' '}
                          </CssSubTitle>
                          {watch('is_approve') === RadioValue.REJECT && (
                            <CssToError
                              onClick={() => item.getError()}
                              reApproved={item?.errorDesc?.length > 0}
                            >
                              {item.toError}
                            </CssToError>
                          )}
                        </CssContentTitle>
                        <Stack
                          direction="column"
                          alignItems={'flex-start'}
                          justifyContent={'flex-start'}
                        >
                          {item.content}
                        </Stack>
                      </Stack>
                      {item.errorDesc?.length > 0 && (
                        <>
                          {item?.isError === ListName.EXPERIENCES ? (
                            <></>
                          ) : (
                            <CssStackError
                              sx={{
                                width: !isMobile ? defaultSxMax.width : minWidth
                              }}
                            >
                              {item.errorDesc?.map((i, inx) => {
                                return (
                                  <div
                                    key={inx}
                                    marginTop={'4px'}
                                    sx={{ width: defaultSxMax.width }}
                                  >
                                    <Stack>
                                      <p>{`${inx + 1}. ${i?.name}`}</p>
                                      <span>{i?.desc}</span>
                                    </Stack>
                                  </div>
                                );
                              })}
                            </CssStackError>
                          )}
                        </>
                      )}
                    </Stack>
                  </CssContentInfo>
                );
              })}
            </Stack>
          </V2Box>

          <Stack direction={'column'}>
            <V2Box align="left">
              <CssTitle>Duyệt hồ sơ ứng viên</CssTitle>
              <Stack
                direction="column"
                sx={{
                  marginTop: '8px',
                  width: !isMobile ? defaultSxLeft.width : minWidth
                }}
              >
                <Controller
                  name="is_approve"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field}>
                      {RadioSelected.map(i => {
                        return (
                          <FormControlLabel
                            sx={{
                              width: !isMobile ? defaultSxLeft.width : minWidth
                            }}
                            key={i.value}
                            value={i.value}
                            control={
                              <Radio
                                sx={{
                                  '&.Mui-checked': {
                                    color: '#D14200'
                                  }
                                }}
                              />
                            }
                            label={i.label}
                          />
                        );
                      })}
                    </RadioGroup>
                  )}
                />
              </Stack>

              {renderFormErrors}
            </V2Box>
            {renderButtonApproved}
          </Stack>
        </Stack>
      </V2Page>

      {modalInfo && jobseeker && (
        <ModalInfo
          modalInfo={modalInfo}
          setModalInfo={setModalInfo}
          data={jobseeker}
        />
      )}
    </>
  );
};

export default ReviewJobSeekerDetail;
