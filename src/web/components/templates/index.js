import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, TextField } from '@mui/material';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SelectFilter,
  Textarea,
  UploadExcel
} from 'components/common';
import { BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { messageTypeAction, templateAction } from 'redux/actions';
import { resources } from 'resources';
import { templateServices } from 'services';
import {
  MSG_TYPES,
  parseHashLocation,
  TemplateFileType,
  websites
} from 'utils';
import * as yup from 'yup';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };
const largeInputWidth = '500px';
const updatedWebsites = [...websites, { label: 'Vieclam.net', value: 3 }];

const site_id = +(process.env.SITE_ID || 1);

const defaultValues = {
  site_id,
  code: '',
  name: '',
  subject: '',
  body: '',
  description: '',
  body_binary: '',
  /** Cờ xác định template đã thay đổi. Dùng cho trường hợp update,
   * cần biết template đã bị sửa đổi hay chưa?
   */
  template_changed: false
};

const schema = yup
  .object({
    code: yup.string().required(resources.template.codeIsRequired),
    name: yup.string().required(resources.template.nameIsRequired),
    subject: yup.string().required(resources.template.subjectIsRequired)
  })
  .required();

export const Template = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const { messageTypes } = useSelector(s => s.messageType);
  const {
    getTemplate: { template, message: getTemplateMessage }
  } = useSelector(s => s.template);

  const [pageTitle] = useState(
    isAdd ? resources.template.addPageTitle : resources.template.updatePageTitle
  );
  const [openConfirm, setOpenConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  useEffect(() => {
    return () => {
      dispatch(messageTypeAction.clearMessage());
      dispatch(templateAction.clearModify());
    };
  }, []);

  useEffect(() => {
    getMessageTypes();

    if (location.hash) {
      const { id } = parseHashLocation(location.hash);
      if (id > 0) {
        onGetTemplate(id);
      }
    }
  }, []);

  useEffect(() => {
    const { type, content } = getTemplateMessage;
    if (content) {
      toast(content, { type });
    }
  }, [getTemplateMessage]);

  useEffect(() => {
    if (template) {
      if (template.body_binary) {
        setTemplates([
          { type: TemplateFileType.Custom, data: template.body_binary }
        ]);
      }
      reset({ ...template });
    }
  }, [template]);

  const getMessageTypes = () => {
    dispatch(messageTypeAction.getMessageTypes.request());
  };

  const onGetTemplate = id => {
    dispatch(templateAction.getTemplate.request({ id }));
  };

  const onInputChange = name => e => {
    const value = e.target.value;
    const shouldDirty =
      value !==
      (template && template[name] !== undefined
        ? template[name]
        : defaultValues[name]);
    setValue(name, value, { shouldDirty });
  };

  const onFileChange = files => {
    setTemplates(files);
    setValue('template_changed', true);
  };

  const onSubmit = async data => {
    setLoading(true);
    let apiResponse = null;
    const body = { ...data, body_binary: templates[0] };
    if (isAdd) {
      apiResponse = await templateServices.addTemplate(body);
    } else {
      apiResponse = await templateServices.editTemplate(body);
    }

    if (apiResponse.success) {
      toast.success(apiResponse.response.message);
      if (isAdd) {
        setOpenConfirm(true);
      } else if (template) {
        onGetTemplate(template.id);
      }
    } else {
      toast.error(apiResponse.response?.message);
    }
    setLoading(false);
  };

  const onConfirmAdd = () => {
    reset({ ...defaultValues });
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
  };

  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      const getError = getTemplateMessage.type === MSG_TYPES.ERROR;
      return getError || (!getError && !isDirty);
    }
  };

  return (
    <>
      <Head>
        <title>{`${resources.template.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
            <SelectFilter
              sx={defaultSx}
              size={defaultSize}
              dataSource={updatedWebsites}
              label="Trang"
              onChange={v => setValue('site_id', v)}
              value={watch('site_id')}
              disabled={!isAdd}
            />

            <SelectFilter
              sx={defaultSx}
              size={defaultSize}
              attribute={{ label: 'code', value: 'code' }}
              dataSource={messageTypes}
              label="Mã"
              onChange={v =>
                setValue('code', v, { shouldDirty: true, shouldValidate: true })
              }
              value={watch('code')}
              error={!!errors.code}
              errorMessage={errors.code?.message}
            />

            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tên"
                  size={defaultSize}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                />
              )}
            />

            <Controller
              name="subject"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  sx={defaultSx}
                  label="Tiêu đề"
                  size={defaultSize}
                  error={!!errors.subject}
                  helperText={errors.subject?.message}
                />
              )}
            />

            <Textarea
              label="Nội dung"
              name="body"
              minRows={5}
              variant="outlined"
              sx={defaultSx}
              width={largeInputWidth}
              value={watch('body')}
              onChange={onInputChange('body')}
            />

            <Textarea
              label="Mô tả"
              name="description"
              minRows={5}
              variant="outlined"
              sx={defaultSx}
              width={largeInputWidth}
              value={watch('description')}
              onChange={onInputChange('description')}
            />

            <UploadExcel
              label="Template"
              name="templates"
              onChange={onFileChange}
              files={templates}
              width={largeInputWidth}
            />

            <Stack
              spacing={defaultSpacing}
              direction="row"
              mt={2}
              justifyContent="space-between"
            >
              <CustomButton
                content="Lưu"
                type="submit"
                disabled={disabledSubmit()}
              />

              <CustomButton
                content="Quay lại"
                theme="buttonBackSm"
                onClick={onBackToList}
              />
            </Stack>
          </Stack>
        </form>
      </Page>

      <Confirmation
        title="Xác nhận tiếp tục thêm mới"
        content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
        onConfirm={onConfirmAdd}
        onCancel={onBackToList}
        open={openConfirm}
      />
    </>
  );
};
