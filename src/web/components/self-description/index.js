import React, { useState } from 'react';
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useIsMobile } from 'hooks';
import { FormControl, InputLabel, Stack, TextField } from '@mui/material';
import { getBirthYears } from 'utils';
import { ContentField, CssRadio } from './style';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  MoneyTextBox,
  MultiSelect
} from 'components/common';
import Head from 'next/head';
import { chatGPTServices } from 'services';
import { V2Textarea } from 'components/v2/common';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { toast } from 'react-toastify';

const BC = [{ label: 'Tạo CV' }];

const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const defaultSxMax = { width: 500, background: 'white' };

const schema = yup.object().shape({
  name: yup.string().required('Chưa nhập Tên'),
  birth_year: yup
    .number()
    .required('Chưa chọn năm sinh')
    .typeError('Chưa chọn năm sinh'),
  gender: yup
    .number()
    .required('Chưa chọn giới tính')
    .typeError('Chưa chọn giới tính'),
  level: yup.string().required('Chưa chọn trình độ học vấn')
});

const genderTypes = [
  { value: 0, label: 'Nam' },
  { value: 1, label: 'Nữ' },
  { value: 2, label: 'Không muốn tiết lộ' }
];

const levelTypes = [
  { value: 0, label: 'Trung học' },
  { value: 1, label: 'Trung cấp/Nghề' },
  { value: 2, label: 'Cao đẳng' },
  { value: 3, label: 'Đại học' },
  { value: 4, label: 'Sau đại học' },
  { value: 5, label: 'Khác' }
];

const experienceYearTypes = [
  { value: 0, label: '< 2 năm' },
  { value: 1, label: '2-3 năm' },
  { value: 2, label: '3-5 năm' },
  { value: 3, label: '5-10 năm' },
  { value: 4, label: '> 10 năm' }
];

const jobList = [
  { name: 'Quản lý', id: 1 },
  { name: 'Kế toán', id: 2 },
  { name: 'Hành chính nhân sự', id: 3 },
  { name: 'Công nghệ thông tin', id: 4 },
  { name: 'Kinh doanh', id: 5 },
  { name: 'Nhân viên tư vấn', id: 6 }
];

const defaultValues = {
  name: '',
  birth_year: '',
  gender: genderTypes[0].value,
  level: levelTypes[0].value,
  experience: experienceYearTypes[0].value,
  jobs: [],
  salary: 0,
  cv: '',
  job: ''
};

const SelfDescription = () => {
  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  /* get list name with list Id */
  const getListForTypeWithIds = (listId, arrayType) => {
    let list = [];
    if (listId.length > 0) {
      listId.map(item => {
        const itemWithId = arrayType.find(i => i.id === item);
        if (itemWithId) {
          list.push(itemWithId.name);
        }
      });
    }
    return list;
  };

  /* get name with  Id */
  const getNameWithIs = (id, arrayType) => {
    const field = arrayType.find(i => i.value == id);
    return field.label;
  };

  const getInfoFormChatGPT = async value => {
    const res = await chatGPTServices.postChatGPT(value);
    if (res?.response?.cv && res?.response?.job) {
      toast.success('Thành công');
      setLoading(false);
      setValue('cv', res?.response?.cv);
      setValue('job', res?.response?.job);
    } else {
      toast.error('Thất bại');
      setValue('cv', '');
      setValue('job', '');
      setLoading(false);
    }
  };

  const onSubmit = value => {
    setLoading(true);
    setValue('cv', '');
    setValue('job', '');
    let values = value;
    delete values.cv;
    delete values.job;

    /* Get list Job with list id - jobs*/
    if (values.jobs.length > 0) {
      const name = getListForTypeWithIds(values.jobs, jobList);
      values = {
        ...values,
        jobs: name
      };
    }

    if (values.level >= 0) {
      const name = getNameWithIs(+values.level, levelTypes);
      values = {
        ...values,
        level: name
      };
    }

    if (values.experience >= 0) {
      const name = getNameWithIs(+values.experience, experienceYearTypes);
      values = {
        ...values,
        experience: name
      };
    }

    if (values.gender >= 0) {
      values = {
        ...values,
        gender: getNameWithIs(values.gender, genderTypes)
      };
    }
    getInfoFormChatGPT(values);
  };
  const renderForm = () => {
    return (
      <Stack direction="column" gap={3}>
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Họ và tên"
              ref={field.ref}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              error={!!errors?.name}
              helperText={errors.name ? errors.name?.message : ''}
            />
          )}
        />
        <Controller
          name="birth_year"
          control={control}
          render={({ field }) => (
            <ComboBox
              {...field}
              ref={field.ref}
              label="Năm sinh"
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              value={field.value || ''}
              error={!!errors?.birth_year}
              options={getBirthYears()}
              helperText={errors.birth_year ? errors.birth_year?.message : ''}
            />
          )}
        />

        <ContentField width={!isMobile ? defaultSxMax.width : defaultSx.width}>
          <span className="title">Giới tính </span>

          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <RadioGroup {...field}>
                {genderTypes.map(i => {
                  return (
                    <FormControlLabel
                      sx={!isMobile ? defaultSxMax : defaultSx}
                      size={defaultSize}
                      key={i.value}
                      value={i.value}
                      control={<CssRadio />}
                      label={i.label}
                    />
                  );
                })}
              </RadioGroup>
            )}
          />
        </ContentField>

        <ContentField width={!isMobile ? defaultSxMax.width : defaultSx.width}>
          <span className="title">Trình độ học vấn </span>
          <Controller
            name="level"
            control={control}
            render={({ field }) => (
              <RadioGroup {...field}>
                {levelTypes.map(i => {
                  return (
                    <FormControlLabel
                      sx={!isMobile ? defaultSxMax : defaultSx}
                      size={defaultSize}
                      key={i.value}
                      value={i.value}
                      control={<CssRadio />}
                      label={i.label}
                    />
                  );
                })}
              </RadioGroup>
            )}
          />
        </ContentField>

        <FormControl
          fullWidth
          sx={!isMobile ? defaultSxMax : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="jobs_ids_label">Ngành nghề</InputLabel>
          <Controller
            name="jobs"
            control={control}
            render={({ field }) => (
              <MultiSelect
                {...field}
                labelId="jobs_ids_label"
                label="Ngành nghề"
                sx={!isMobile ? defaultSxMax : defaultSx}
                size={defaultSize}
                data={jobList}
              />
            )}
          />
        </FormControl>

        <ContentField width={!isMobile ? defaultSxMax.width : defaultSx.width}>
          <span className="title">Số năm kinh nghiệm </span>
          <Controller
            name="experience"
            control={control}
            render={({ field }) => (
              <RadioGroup {...field}>
                {experienceYearTypes.map(i => {
                  return (
                    <FormControlLabel
                      sx={!isMobile ? defaultSxMax : defaultSx}
                      size={defaultSize}
                      key={i.value}
                      value={i.value}
                      control={<CssRadio />}
                      label={i.label}
                    />
                  );
                })}
              </RadioGroup>
            )}
          />
        </ContentField>

        <Controller
          name="salary"
          control={control}
          render={({ field }) => (
            <MoneyTextBox
              label="Mức lương kỳ vọng"
              {...field}
              sx={!isMobile ? defaultSxMax : defaultSx}
              size={defaultSize}
              value={field.value || ''}
            />
          )}
        />
      </Stack>
    );
  };

  return (
    <>
      <Head>
        <title>Tạo CV</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <BackdropLoading loading={loading} />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack direction={!isMobile ? 'row' : 'column'} gap={2}>
            <Box align="left">{renderForm()}</Box>
            <Box align="left">
              <Stack
                direction="column"
                gap={2}
                sx={{ width: !isMobile ? defaultSxMax.width : defaultSx.width }}
              >
                <Controller
                  name="cv"
                  control={control}
                  render={({ field }) => (
                    <V2Textarea
                      {...field}
                      label="CV mẫu"
                      minRows={5}
                      variant="outlined"
                      disabled={watch('cv') === ''}
                      width={!isMobile ? defaultSxMax.width : defaultSx.width}
                      sx={defaultSx.width}
                    />
                  )}
                />
                <Controller
                  name="job"
                  control={control}
                  render={({ field }) => (
                    <V2Textarea
                      {...field}
                      label="Đề xuất công việc phù hợp"
                      minRows={5}
                      variant="outlined"
                      disabled={watch('job') === ''}
                      width={!isMobile ? defaultSxMax.width : defaultSx.width}
                      sx={defaultSx.width}
                    />
                  )}
                />
                <Stack alignItems={'end'}>
                  <CustomButton content={<AutorenewIcon />} type="submit" />
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </form>
      </Page>
    </>
  );
};

export default SelfDescription;
