import { Checkbox, FormControlLabel, Stack, TextField } from '@mui/material';
import {
  ComboBox,
  Confirmation,
  CustomButton,
  PhoneInput,
  SelectFilter
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';
import Head from 'next/head';
import React, { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { MSG_TYPES, websites } from 'utils';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { leadsAction, rewardAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { resources } from 'resources';

const defaultSx = { width: 300, background: 'white' };
const defaultSxSmall = { width: 200 };
const defaultSize = 'small';
const defaultSxFilterInput = { width: 550, background: 'white' };
const defaultSxInputSmall = { width: 430 };

const BC = [{ label: 'Thêm mới Lead' }];
const defaultReward = { name: 'Không áp dụng chương trình thưởng', id: 0 };
const muaBanId = 101;
const mogiId = 102;
const defaultFilters = [muaBanId, mogiId];

const defaultValues = {
  site_id: websites[0].value,
  source_id: 0,
  source_url: '',
  name: '',
  phone: '',
  email: '',
  reward_id: defaultReward.id
};

const schema = yup.object().shape({
  name: yup
    .string()
    .required('Bạn chưa nhập Họ và Tên')
    .max(150, 'Họ và Tên không quá 150 ký tự')
    .min(2, 'Họ và Tên ít nhất 2 ký tự'),
  reward_id: yup.number().typeError('Bạn chưa chọn Chương trình thưởng'),
  phone: yup
    .string()
    .matches(/^0\d{9}$/, resources.common.phoneIsInvalidLength),
  email: yup.string().email('Email chưa đúng định dạng').nullable()
});

const Add = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const router = useRouter();

  const {
    leadAddBySale: { loading, message: messageAdd },
    sourceLead
  } = useSelector(state => state.lead);

  const {
    rewardsByCode,
    rewardDefault: { message: messDefaultReward }
  } = useSelector(state => state.reward);

  const [rewards, setRewards] = useState([]);
  const [sourceLeadId, setSourceLeadId] = useState([]);

  const [isChecked, setIsChecked] = useState(false);

  const {
    self: { is_operator }
  } = useSelector(state => state.user);

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  // Get reward
  useEffect(() => {
    getRewardByCode();
  }, []);

  // Set default reward
  useEffect(() => {
    if (rewardsByCode.length > 0) {
      setRewards([defaultReward].concat(rewardsByCode));
      // isCheck default rewards
      const isDefault = rewardsByCode.find(i => i?.is_default);
      if (isDefault) {
        setValue('reward_id', isDefault?.id);
      } else {
        setValue('reward_id', defaultReward.id);
      }
    }
  }, [rewardsByCode]);

  // clear messages
  useEffect(() => {
    return () => {
      dispatch(leadsAction.cleanAddLeadBySale());
      dispatch(rewardAction.clearSetRewardDefault());
    };
  }, []);

  // get sources
  useEffect(() => {
    dispatch(leadsAction.getSourceLead.request());
  }, []);

  const getSource = value => {
    const hasId = defaultFilters.includes(value);
    return !hasId;
  };

  useEffect(() => {
    if (sourceLead.length > 0) {
      const currentSource = sourceLead?.filter(item => getSource(item?.value));
      if (currentSource.length > 0) {
        setSourceLeadId(currentSource);
        setValue('source_id', currentSource[0].value);
      }
    }
  }, [sourceLead]);

  // action add lead by sale
  useEffect(() => {
    if (messageAdd?.content) {
      const { type, content } = messageAdd;
      const onClose = () => dispatch(leadsAction.cleanAddLeadBySale());
      toast(content, { type, onClose });
      if (messageAdd.type === MSG_TYPES.SUCCESS) {
        resetValue();
      }
    }
  }, [messageAdd]);

  // Set Default reward action
  useEffect(() => {
    if (messDefaultReward?.content) {
      const { type, content } = messDefaultReward;
      const onClose = () => dispatch(rewardAction.clearSetRewardDefault());
      toast(content, { type, onClose });
      if (messDefaultReward.type === MSG_TYPES.SUCCESS) {
        getRewardByCode();
      }
      afterReCallReward();
    }
  }, [messDefaultReward]);

  const getRewardByCode = () => {
    const param = { code: 'lead_register' };
    dispatch(rewardAction.getRewardsByCode.request(param));
  };

  // get rewards call api
  const getRewards = () => {
    const idSelected = watch('reward_id');
    const param = { reward_id: idSelected };
    dispatch(rewardAction.setRewardsDefault.request(param));
  };

  const onSubmit = data => {
    dispatch(leadsAction.addLeadBySale.request(data));
  };

  const resetValue = () => {
    reset({ ...defaultValues, source_id: sourceLeadId[0]?.value });
  };

  const onBackToList = () => {
    router.back();
  };

  const handleCheck = (e, value) => {
    setIsChecked(value);
  };

  const onConfirm = () => {
    getRewards();
  };

  const afterReCallReward = () => {
    setIsChecked(false);
  };

  const hadDefaultReward = () => {
    const idSelected = watch('reward_id');
    const hadDefault = rewards.find(i => i?.is_default);
    if (hadDefault && idSelected === hadDefault?.id) {
      return true;
    } else {
      return false;
    }
  };

  // button
  const btnAdd = useMemo(() => {
    return (
      <Stack
        sx={!isMobile ? defaultSxFilterInput : defaultSx}
        direction={'row'}
        justifyContent={'space-between'}
      >
        <CustomButton
          content="Quay lại"
          theme="buttonBackSm"
          showOnlyStartIcon={isMobile}
          onClick={onBackToList}
        />
        <CustomButton
          content="Thêm mới"
          type="submit"
          loading={loading}
          disabled={!isDirty}
          theme={'buttonCreateSm'}
          showOnlyStartIcon={isMobile}
        />
      </Stack>
    );
  }, [loading, isDirty, isMobile]);

  const renderReward = useMemo(() => {
    return (
      <Stack direction={'row'} spacing={1} justifyContent={'flex-start'}>
        <Controller
          name="reward_id"
          control={control}
          render={({ field }) => (
            <ComboBox
              {...field}
              labelAttribute="name"
              valueAttribute="id"
              options={rewards}
              label="Chương trình thưởng"
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={v => setValue('reward_id', v)}
              value={watch('reward_id')}
              sx={
                !isMobile
                  ? !is_operator
                    ? defaultSxFilterInput
                    : defaultSxInputSmall
                  : !is_operator
                  ? defaultSx
                  : defaultSxSmall
              }
              size={defaultSize}
              error={!!errors.reward_id}
              helperText={errors.reward_id ? errors.reward_id?.message : ''}
            />
          )}
        />

        {is_operator && (
          <FormControlLabel
            control={
              <Checkbox
                checked={isChecked || hadDefaultReward()}
                onChange={handleCheck}
                disabled={watch('reward_id') === defaultReward.id}
              />
            }
            label="Mặc định"
          />
        )}
      </Stack>
    );
  }, [watch('reward_id'), isMobile, rewards, isChecked, is_operator]);

  return (
    <>
      <Head>
        <title>Thêm mới Lead</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <Box fullWidth>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack
              direction={'column'}
              spacing={2}
              alignItems={!isMobile ? 'flex-start' : 'center'}
            >
              <SelectFilter
                label="Websites"
                value={watch('site_id')}
                onChange={v => setValue('site_id', v)}
                dataSource={websites}
                sx={!isMobile ? defaultSxFilterInput : defaultSx}
                size={defaultSize}
              />
              <SelectFilter
                label="Nguồn"
                value={watch('source_id')}
                onChange={v => setValue('source_id', v)}
                dataSource={sourceLeadId}
                sx={!isMobile ? defaultSxFilterInput : defaultSx}
                size={defaultSize}
              />

              <Controller
                name="source_url"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Liên kết nguồn"
                    value={value}
                    type="text"
                    inputProps={{ maxLength: 150 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors.source_url}
                    sx={!isMobile ? defaultSxFilterInput : defaultSx}
                    size={defaultSize}
                    helperText={
                      errors.source_url ? errors.source_url?.message : ''
                    }
                    inputRef={ref}
                  />
                )}
              />
              <Controller
                name="name"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Họ và tên"
                    value={value}
                    type="text"
                    inputProps={{ maxLength: 150 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={!!errors.name}
                    sx={!isMobile ? defaultSxFilterInput : defaultSx}
                    size={defaultSize}
                    helperText={errors.name ? errors.name?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              <Controller
                name="phone"
                control={control}
                render={({ field }) => {
                  return (
                    <PhoneInput
                      {...field}
                      id="phone"
                      label="Điện thoại"
                      sx={!isMobile ? defaultSxFilterInput : defaultSx}
                      size={defaultSize}
                      error={!!errors.phone}
                      helperText={errors.phone ? errors.phone?.message : ''}
                    />
                  );
                }}
              />

              <Controller
                name="email"
                control={control}
                render={({ field: { onChange, onBlur, value, name, ref } }) => (
                  <TextField
                    id={name}
                    label="Email"
                    value={value}
                    type="text"
                    inputProps={{ maxLength: 150 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    sx={!isMobile ? defaultSxFilterInput : defaultSx}
                    size={defaultSize}
                    error={!!errors.email}
                    helperText={errors.email ? errors.email?.message : ''}
                    inputRef={ref}
                  />
                )}
              />

              {renderReward}

              {btnAdd}
            </Stack>
          </form>
        </Box>
      </Page>

      {isChecked && (
        <Confirmation
          title="Xác nhận"
          content={`Bạn có muốn chọn chương trình này làm chương trình mặc định cho chức năng thêm mới Lead hay không?`}
          open={isChecked}
          onConfirm={onConfirm}
          onCancel={() => setIsChecked(false)}
        />
      )}
    </>
  );
};

export default Add;
