import React from 'react';
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useIsMobile } from 'hooks';
import { Stack, TextField } from '@mui/material';
import { getBirthYears } from 'utils';
import { ContentField, CssRadio } from './style';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import {
  ComboBox,
  CustomButton,
  MoneyTextBox,
  MultiSelect
} from 'components/common';
import Head from 'next/head';
import { chatGPTServices } from 'services';
import { V2Textarea } from 'components/v2/common';

const BC = [{ label: 'Title' }];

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
  jobs_ids: [],
  price: 0,
  text: ''
};

const filedReq = {
  name: 'Họ và Tên',
  birth_year: 'Ngày Sinh',
  gender: 'Giới tính',
  level: 'Trình độ học vấn',
  jobs_ids: 'Ngành nghề',
  price: 'Mức lương'
};
const SelfDescription = () => {
  const isMobile = useIsMobile();

  const {
    control,
    reset,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues,
    resolver: yupResolver(schema)
  });

  const BgRadio = props => {
    return <Radio disableRipple color="default" {...props} />;
  };

  const handleChange = event => {
    console.log('event.target.value >>>', event.target.value);
    setValue('gender', event.target.value);
  };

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

  const convertValuesToString = values => {
    /* get files name of value  */
    const valueToObjects = Object.keys(values);

    const params = valueToObjects.map(item => {
      const keyName = filedReq[item];
      const valueName = values[item];
      return { [`${keyName}`]: valueName.toString() };
    });

    let objectParams = {};
    params.forEach(item => {
      objectParams = Object.assign(item, objectParams);
      return objectParams;
    });

    return objectParams;
  };

  const getInfoFormChatGPT = async value => {
    const res = await chatGPTServices.getChatGPT(value);
    const { success, response } = res;
    if (success) {
      console.log('response >>>', response);
      setValue('text', res);
    }
  };

  const onSubmit = value => {
    let values = value;
    delete values.text;

    /* Get list Job with list id - jobs_ids*/
    if (values.jobs_ids.length > 0) {
      const name = getListForTypeWithIds(values.jobs_ids, jobList);
      values = {
        ...values,
        jobs_ids: name.toString()
      };
    }

    if (values.level) {
      const name = getNameWithIs(+values.level, levelTypes);
      values = {
        ...values,
        level: name
      };
    }

    if (values.gender) {
      values = {
        ...values,
        gender: getNameWithIs(values.gender, genderTypes)
      };
    }

    const paramsJson = convertValuesToString(values);
    console.log('paramsJson >>>', paramsJson);

    getInfoFormChatGPT(paramsJson);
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

        <Controller
          name="jobs_ids"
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
        <Controller
          name="price"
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

        <Controller
          name="text"
          control={control}
          render={({ field }) => (
            <V2Textarea
              {...field}
              minRows={5}
              variant="outlined"
              disabled={watch('text') === ''}
              width={!isMobile ? defaultSxMax.width : defaultSx.width}
              sx={defaultSx.width}
            />
          )}
        />

        <Stack alignItems={'end'}>
          <CustomButton
            content="Tạo"
            type="submit"
            sx={{ padding: '0 20px' }}
            height={40}
          />
        </Stack>
      </Stack>
    );
  };

  return (
    <>
      <Head>
        <title>Title</title>
      </Head>
      <Page BreadcrumbRender={<BreadCrumb options={BC} />}>
        <Box align="left">
          <form onSubmit={handleSubmit(onSubmit)}>{renderForm()}</form>
        </Box>
      </Page>
    </>
  );
};

export default SelfDescription;
