import Head from 'next/head';
import { resources } from 'resources';
import { useState, useEffect } from 'react';
import { BreadCrumb, Page } from 'components/layout/common';
import { CustomButton } from 'components/common';
import {
  FormControl,
  InputLabel,
  Select,
  Stack,
  MenuItem,
  TextField,
  FormGroup,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'next/router';
import { useSelector, useDispatch } from 'react-redux';
import { rewardAction, rewardRuleAction } from 'redux/actions';
import { parse } from 'query-string';
import { toast } from 'react-toastify';
import { DatePicker } from '@mui/lab';
import {
  MSG_TYPES,
  isDateValid,
  defaultDateFormat,
  defaultDateMask
} from 'utils';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: 300, background: 'white' };

const siteIds = [
  { label: 'Muaban.net', value: 1 },
  { label: 'Mogi.vn', value: 2 }
];

const formDefaultValues = {
  site_id: 1,
  name: '',
  start_date: '',
  end_date: '',
  reward_rule_id: 0,
  publish: false
};

const Reward = ({ isAdd }) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const [pageTitle, setPageTitle] = useState(
    isAdd ? resources.reward.addPageTitle : resources.reward.updatePageTitle
  );
  const [getRewardError, setGetRewardError] = useState(false);

  const [rangeDate, setRangeDate] = useState({
    error: false,
    beginDate: new Date(),
    endDate: new Date()
  });

  const onBackToList = () => {
    router.back();
  };

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    mode: 'onBlur'
  });

  const {
    loading,
    message: modifyRewardMessage,
    id
  } = useSelector(state => state.reward.modifyReward);

  const {
    getRewardRulesAll: { rewardRulesAll }
  } = useSelector(state => state.rewardRule);

  const { reward, message: getRewardMessage } = useSelector(
    state => state.reward.getRewardById
  );

  const GetRewardRules = () => {
    dispatch(rewardRuleAction.getRewardRulesAll.request());
  };

  useEffect(() => {
    if (location.hash) {
      const { id, site_id } = parse(location.hash, {
        parseNumbers: true
      });
      setValue('site_id', site_id);
      if (id) {
        dispatch(rewardAction.getRewardById.request({ id }));
      }
    }
  }, []);

  useEffect(() => {
    return () => dispatch(rewardAction.clearAllModifyReward());
  }, []);

  useEffect(() => {
    GetRewardRules();
  }, []);

  useEffect(() => {
    if (reward) {
      reset({
        ...reward,
        start_date: new Date(reward.start_date),
        end_date: new Date(reward.end_date)
      });
    }
  }, [reward]);

  useEffect(() => {
    if (getRewardMessage.content) {
      const { type, content } = getRewardMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetRewardError(true);
        toast(content, { type });
      } else {
        setGetRewardError(false);
      }
    }
  }, [getRewardMessage]);

  useEffect(() => {
    if (modifyRewardMessage.content) {
      const { type, content } = modifyRewardMessage;
      toast(content, { type });

      if (modifyRewardMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd) {
          router.back();
        } else if (reward) {
          dispatch(rewardAction.getRewardById.request({ id: reward.id }));
        }
      }
    }
  }, [modifyRewardMessage]);

  useEffect(() => {
    setValue('start_date', rangeDate.beginDate);
    setValue('end_date', rangeDate.endDate);
  }, [rangeDate]);

  const onSubmit = data => {
    if (isAdd) {
      dispatch(rewardAction.addReward.request(data));
    } else {
      dispatch(rewardAction.updateReward.request(data));
    }
  };

  return (
    <>
      <Head>
        <title>
          {resources.reward.addPageTitle} | ${pageTitle}`
        </title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} mt={1}>
            {isAdd ? (
              <FormControl fullWidth>
                <InputLabel id="site_id_label">Website</InputLabel>
                <Controller
                  name="site_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <Select
                      labelId="site_id_label"
                      label="Website"
                      sx={defaultSx}
                      size={defaultSize}
                      value={value || ''}
                      onChange={onChange}
                    >
                      {siteIds.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
            ) : (
              <FormControl fullWidth>
                <InputLabel id="site_id_label">Website</InputLabel>
                <Controller
                  name="site_id"
                  control={control}
                  render={({
                    field: { value, name, ref, onBlur, onChange }
                  }) => (
                    <Select
                      labelId="site_id_label"
                      label="Website"
                      disabled
                      sx={defaultSx}
                      size={defaultSize}
                      value={value || ''}
                      onChange={onChange}
                    >
                      {siteIds.map(item => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
            )}

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên chương trình"
                  size={defaultSize}
                  value={field.value || ''}
                  error={!!errors.url}
                  helperText={errors.url?.message}
                  inputRef={field.ref}
                />
              )}
            />

            <Controller
              name="start_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày bắt đầu"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  onChange={date => {
                    if (date !== null && isDateValid(date)) {
                      const endDate = getValues('end_date');
                      if (endDate === null) {
                        setValue('end_date', new Date());
                      }
                    }
                    field.onChange(date);
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      style={defaultSx}
                      size={defaultSize}
                      error={!!errors.start_date}
                      helperText={errors.start_date?.message}
                    />
                  )}
                />
              )}
            />
            <Controller
              name="end_date"
              control={control}
              render={({ field }) => (
                <DatePicker
                  {...field}
                  label="Ngày kết thúc"
                  inputFormat={defaultDateFormat}
                  mask={defaultDateMask}
                  onChange={date => {
                    if (date !== null && isDateValid(date)) {
                      const startDate = getValues('start_date');
                      if (startDate === null) {
                        setValue('start_date', new Date());
                      }
                    }
                    field.onChange(date);
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      style={defaultSx}
                      size={defaultSize}
                      error={!!errors.end_date}
                      helperText={errors.end_date?.message}
                    />
                  )}
                />
              )}
            />

            <FormControl fullWidth>
              <InputLabel id="rule_label">Quy tắc</InputLabel>
              <Controller
                name="reward_rule_id"
                control={control}
                render={({ field: { value, name, ref, onBlur, onChange } }) => (
                  <Select
                    labelId="rule_id_label"
                    label="Quy tắc"
                    sx={defaultSx}
                    size={defaultSize}
                    value={rewardRulesAll.length > 0 ? value : ''}
                    onChange={onChange}
                  >
                    <MenuItem key={0} value={0}></MenuItem>
                    {rewardRulesAll.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            <Controller
              name="publish"
              control={control}
              render={({ field }) => (
                <FormGroup>
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Công khai"
                  />
                </FormGroup>
              )}
            />
          </Stack>
          <Stack spacing={defaultSpacing} direction="row" sx={{ marginTop: 2 }}>
            <CustomButton
              content={isAdd ? 'Thêm mới' : 'Chỉnh sửa'}
              theme={isAdd ? 'buttonCreateSm' : ''}
              type="submit"
            />

            <CustomButton
              content="Quay lại"
              theme="buttonBackSm"
              onClick={onBackToList}
            />
          </Stack>
        </form>
      </Page>
    </>
  );
};
export default Reward;
