import {
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  IconButton,
  Radio,
  RadioGroup,
  Stack,
  TextField
} from '@mui/material';
import {
  V2IconButton,
  V2Input,
  V2Textarea,
  V2TitlePage
} from 'components/v2/common';
import { V2Box, V2Page, V2TopPage } from 'components/v2/layout';
import React, { useEffect, useMemo, useState } from 'react';
import {
  CssButton,
  CssButtonConform,
  CssContentTitle,
  CssIconButton,
  CssStackError,
  CssSubTitle,
  CssTitle,
  CssToError,
  ImageListing,
  ImageWrapperListing
} from '../style';
import { useIsMobile } from 'hooks';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import V2CustomButton from 'components/v2/common/custom-button';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { parse } from 'query-string';
import { jobseekerReviewAction } from 'redux/actions';
import * as yup from 'yup';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 550, background: 'white' };
const defaultInput = { width: 326, background: 'white', height: 40 };
const defaultSxLeft = { width: 443, background: 'white' };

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
  phone: '',
  full_name: '',
  email: '',
  avatar: '',
  skills: '',
  experiences: [experiencesForm]
};

const ReviewJobSeekerDetail = () => {
  const isMobile = useIsMobile();
  const router = useRouter();
  const dispatch = useDispatch();
  const { jobseeker, configErrors } = useSelector(
    state => state.jobseekerReview
  );

  const [errorsName, setErrorsName] = useState([]);
  const [errorsAvatar, setErrorsAvatar] = useState([]);
  const [errorsSkill, setErrorsSkill] = useState([]);
  const [errorsOldComp, setErrorsOldComp] = useState([]);
  const [errorCurrent, setErrorCurrent] = useState('');

  const [errorData, setErrorData] = useState({});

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

  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray(
    {
      control,
      name: 'experiences'
    }
  );

  /* Get id jobseeker  */
  const { id: reviewId } = parse(location.hash);

  useEffect(() => {
    if (reviewId) {
      dispatch(jobseekerReviewAction.getJobseeker.request({ id: reviewId }));
    }
  }, [reviewId]);

  useEffect(() => {
    if (watch('is_approve') === RadioValue.REJECT) {
      /* Get list of config  if Reject jobseeker*/
      dispatch(jobseekerReviewAction.getListOfConfig.request());
    } else if (watch('is_approve') == RadioValue.APPROVED) {
      /*   Reset all Error if select Radio Approved */
      resetAllError();
    }
  }, [watch('is_approve')]);

  /* Set data for jobseeker  */

  useEffect(() => {
    setValue('phone', jobseeker?.phone);
    setValue('full_name', jobseeker?.full_name);
    setValue('email', jobseeker?.email);
    setValue('avatar', jobseeker?.avatar);
    setValue('skills', jobseeker?.skills);
    setValue('experiences', jobseeker?.experiences);
  }, [jobseeker, reviewId]);

  const resetAllError = () => {
    setErrorsName([]);
    setErrorsAvatar([]);
    setErrorsSkill([]);
    setErrorsOldComp([]);
    setErrorCurrent([]);
  };
  /* Add field for experiences */
  const handleAddPldComp = () => {
    const index = +watch('experiences').length;
    insert(index, experiencesForm);
  };
  /* Remove field for experiences */
  const handleRemovePldComp = () => {
    const index = +watch('experiences').length - 1;
    remove(index);
  };

  /*  Set list error for type selected*/
  const getErrorText = type => {
    setErrorCurrent(type);

    /* List error for full_name */
    if (configErrors?.review_text_error?.length > 0) {
      const newList = changeDataErrors(configErrors.review_text_error);
      const errorDesCurrent = errorData?.full_name;
      if (type === ListName.NAME) {
        if (errorDesCurrent?.length > 0) {
          const listCompared = getListCompareWithErrorData(
            newList,
            errorDesCurrent
          );
          setErrorsName(listCompared);
        } else {
          setErrorsName(newList);
        }
      }
    }

    /* List error for skills */
    if (configErrors?.review_text_error?.length > 0) {
      const newList = changeDataErrors(configErrors.review_text_error);
      const errorDesCurrent = errorData?.skills;
      if (type === ListName.SKILLS) {
        if (errorDesCurrent?.length > 0) {
          const listCompared = getListCompareWithErrorData(
            newList,
            errorDesCurrent
          );
          setErrorsSkill(listCompared);
        } else {
          setErrorsSkill(newList);
        }
      }
    }

    /* List error for experiences */
    if (configErrors?.review_text_error?.length > 0) {
      const newList = changeDataErrors(configErrors.review_text_error);
      const errorDesCurrent = errorData?.experiences;
      if (type === ListName.EXPERIENCES) {
        if (errorDesCurrent?.length > 0) {
          const listCompared = getListCompareWithErrorData(
            newList,
            errorDesCurrent
          );
          setErrorsOldComp(listCompared);
        } else {
          setErrorsOldComp(newList);
        }
      }
    }
  };
  /**
   *
   * @param {*} arrayByType type "text" or "image"
   * @param {*} array type error data
   * @returns
   */
  const getListCompareWithErrorData = (arrayByType, array) => {
    const listCompare = arrayByType.map(item => {
      const hadId = array?.filter(i => item.id === i.id);
      return hadId.length > 0
        ? { ...item, isSelect: true, desc: hadId[0]?.desc }
        : item;
    });
    return listCompare;
  };

  /* Set list error for image */
  const getErrorImage = () => {
    setErrorCurrent(ListName.AVATAR);
    if (configErrors?.review_image_error?.length > 0) {
      const newList = changeDataErrors(configErrors.review_image_error);
      setErrorsAvatar(newList);
    }
  };

  const changeDataErrors = list => {
    const newList = list.map((i, index) => {
      return { ...i, isSelect: false, index: index + 1, desc: '' };
    });
    return newList;
  };

  /* Handle checked change checked for list */
  const handleChange = event => {
    const id = +event.target.name;
    const checked = event.target.checked;

    /*   error Name */
    if (errorCurrent === ListName.NAME) {
      const changeList = getItemChecked(errorsName, id, checked);
      setErrorsName(changeList);
    }

    /*   error Image */
    if (errorCurrent === ListName.AVATAR) {
      const changeList = getItemChecked(errorsAvatar, id, checked);
      setErrorsAvatar(changeList);
    }

    /*   error Skills */
    if (errorCurrent === ListName.SKILLS) {
      const changeList = getItemChecked(errorsSkill, id, checked);
      setErrorsSkill(changeList);
    }

    /*   error OldComp */
    if (errorCurrent === ListName.EXPERIENCES) {
      const changeList = getItemChecked(
        errorsOldComp,
        +event.target.name,
        event.target.checked
      );
      setErrorsOldComp(changeList);
    }
  };

  const getItemChecked = (array, id, check) => {
    const item = array.map(i => {
      return i.id === id ? { ...i, isSelect: check } : i;
    });
    return item;
  };

  /* Change value for desc of error */
  const handelChangeDesc = e => {
    const id = e.target.name;
    const value = e.target.value;

    if (errorCurrent === ListName.NAME) {
      const newList = getItemDesc(errorsName, +id, value);
      setErrorsName(newList);
    }
    if (errorCurrent === ListName.AVATAR) {
      const newList = getItemDesc(errorsAvatar, +id, value);
      setErrorsAvatar(newList);
    }

    if (errorCurrent === ListName.SKILLS) {
      const newList = getItemDesc(errorsSkill, +id, value);
      setErrorsSkill(newList);
    }

    if (errorCurrent === ListName.EXPERIENCES) {
      const newList = getItemDesc(errorsOldComp, +id, value);
      setErrorsOldComp(newList);
    }
  };

  const getItemDesc = (array, id, value) => {
    const item = array.map(i => {
      return i.id === id ? { ...i, desc: value } : i;
    });
    return item;
  };

  const handleConform = () => {
    if (errorCurrent === ListName.NAME) {
      const newList = resetForConform(errorsName);
      if (errorData?.full_name > 0) {
        const list = Array.from(new Set(newList.flat()));
        setErrorData({
          ...errorData,
          full_name: errorData?.full_name?.concat(list)
        });
      } else {
        setErrorData({
          ...errorData,
          full_name: newList
        });
      }
    }

    if (errorCurrent === ListName.AVATAR) {
      const newList = resetForConform(errorsAvatar);
      if (errorData?.avatar > 0) {
        const list = Array.from(new Set(newList.flat()));
        setErrorData({
          ...errorData,
          avatar: errorData?.avatar?.concat(list)
        });
      } else {
        setErrorData({
          ...errorData,
          avatar: newList
        });
      }
    }

    if (errorCurrent === ListName.SKILLS) {
      const newList = resetForConform(errorsSkill);
      if (errorData?.skills > 0) {
        const list = Array.from(new Set(newList.flat()));
        setErrorData({
          ...errorData,
          avatar: errorData?.skills?.concat(list)
        });
      } else {
        setErrorData({
          ...errorData,
          skills: newList
        });
      }
    }

    if (errorCurrent === ListName.EXPERIENCES) {
      const newList = resetForConform(errorsOldComp);
      if (errorData?.experiences > 0) {
        const list = Array.from(new Set(newList.flat()));
        setErrorData({
          ...errorData,
          experiences: errorData?.experiences?.concat(list)
        });
      } else {
        setErrorData({
          ...errorData,
          experiences: newList
        });
      }
    }
  };

  const resetForConform = array => {
    const errorItem = array?.filter(i => i.isSelect);
    const newList = errorItem?.map(i => {
      return { id: i.id, name: i.name, desc: i.desc };
    });
    return newList;
  };

  const nameContent = useMemo(() => {
    return (
      <Controller
        name="full_name"
        control={control}
        render={({ field }) => (
          <V2Input
            {...field}
            label="Tên"
            ref={field.ref}
            sx={!isMobile ? defaultInput : defaultSx}
            size={defaultSize}
          />
        )}
      />
    );
  }, [watch('full_name')]);

  const avatarContent = useMemo(() => {
    const avatar = 'https://i.postimg.cc/NLnvH4hx/SonTung.png';
    return (
      <ImageWrapperListing isMobile={isMobile}>
        {avatar === '' ? (
          <ImageListing src="/images/default_image.png" />
        ) : (
          <ImageListing src={avatar} />
        )}
      </ImageWrapperListing>
    );
  }, [watch('avatar')]);

  const renderDescription = useMemo(() => {
    return (
      <>
        <Controller
          name={'skills'}
          control={control}
          render={({ field }) => (
            <V2Textarea
              {...field}
              minRows={5}
              variant="outlined"
              width={defaultSxMax.width}
              sx={defaultSxMax}
            />
          )}
        />
      </>
    );
  }, [[watch('skills')]]);

  const renderOldComp = useMemo(() => {
    return (
      <>
        {/* {fields.length > 0 && (
          <Stack alignItems={'flex-end'} sx={{ width: defaultSxMax.width }}>
            <V2IconButton icon={<RemoveIcon />} onClick={handleRemovePldComp} />
          </Stack>
        )} */}

        {fields.map((item, index) => {
          return (
            <Stack
              direction={'column'}
              alignItems={'flex-start'}
              justifyContent={'center'}
              spacing={1.5}
              marginTop={'16px'}
              key={item.id}
            >
              <Controller
                name={`experiences.[${index}].company_name`}
                control={control}
                render={({ field }) => (
                  <V2Input
                    {...field}
                    label="Tên công ty"
                    ref={field.ref}
                    sx={{ width: defaultSxMax.width }}
                    size={defaultSize}
                  />
                )}
              />

              <Controller
                key={item.id}
                name={`experiences.[${index}].description`}
                control={control}
                render={({ field }) => (
                  <V2Input
                    {...field}
                    label="Mô tả"
                    ref={field.ref}
                    sx={{ width: defaultSxMax.width }}
                    size={defaultSize}
                  />
                )}
              />
            </Stack>
          );
        })}

        {/* <Stack alignItems={'flex-end'} sx={{ width: defaultSxMax.width }}>
          <V2IconButton icon={<AddIcon />} onClick={handleAddPldComp} />
        </Stack> */}
      </>
    );
  }, [watch('experiences')]);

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
      getError: () => getErrorImage(ListName.AVATAR),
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
      name: 'Tên nơi làm việc cũ',
      content: <>{renderOldComp}</>,
      toError:
        errorData?.experiences?.length > 0 ? 'Duyệt lại' : 'Chọn lý do vi phạm',
      getError: () => getErrorText(ListName.EXPERIENCES),
      isError: ListName.EXPERIENCES,
      errors: errorsOldComp,
      errorDesc: errorData?.experiences
    }
  ];

  const renderFormErrors = useMemo(() => {
    const newList = formList.filter(i => i.isError === errorCurrent)[0];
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
                  sx={{ width: defaultSxLeft.width }}
                >
                  {newList?.errors?.map((i, inx) => {
                    return (
                      <Stack direction={'column'} alignItems={'flex-start'}>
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
                            name={i.desc}
                            control={control}
                            render={({ field }) => (
                              <V2Input
                                label="Mô tả"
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
    return (
      <V2Box align="left">
        <Stack sx={{ width: defaultSxLeft.width }}>
          <V2CustomButton
            content="Duyệt hồ sơ"
            size={defaultSize}
            disabled={watch('is_approve') !== RadioValue.APPROVED}
            sx={{
              width: '100%',
              '&.Mui-disabled': {
                backgroundColor: '#dadcdf'
              }
            }}
          />
        </Stack>
      </V2Box>
    );
  }, [watch('is_approve')]);

  return (
    <>
      <V2Page title="Duyệt hồ sơ ứng viên ">
        {/* <BackdropLoading loading={loading} /> */}
        <V2TopPage>
          <V2TitlePage description="Duyệt hồ sơ ứng viên" backPage={true} />
        </V2TopPage>
        <Stack direction={!isMobile ? 'row' : 'column'} spacing={1}>
          <V2Box align="left">
            <CssTitle>Chi tiết ứng viên</CssTitle>
            <Stack direction="column" sx={{ marginTop: '10px' }}>
              {formList.map((item, index) => {
                return (
                  <>
                    <Stack key={index} spacing={0.5} paddingBottom={'4px'}>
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
                      <CssStackError>
                        {item.errorDesc?.map((i, index) => {
                          return (
                            <div
                              key={index}
                              marginTop={'4px'}
                              sx={{ width: defaultSxMax.width }}
                            >
                              <Stack>
                                <p>{`${index + 1}. ${i?.name}`}</p>
                                <span>{i?.desc}</span>
                              </Stack>
                            </div>
                          );
                        })}
                      </CssStackError>
                    )}
                  </>
                );
              })}
            </Stack>
          </V2Box>

          <Stack direction={'column'}>
            <V2Box align="left">
              <CssTitle>Duyệt hồ sơ ứng viên</CssTitle>
              <Stack direction="column" sx={{ marginTop: '8px' }}>
                <Controller
                  name="is_approve"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field}>
                      {RadioSelected.map(i => {
                        return (
                          <FormControlLabel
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
                            sx={defaultSxLeft}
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
    </>
  );
};

export default ReviewJobSeekerDetail;
