import {
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField
} from '@mui/material';
import { BreadCrumb, MainContent, Page } from 'components/layout/common';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { menuAction } from 'redux/actions';
import { resources } from 'resources';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { LoadingButton } from '@mui/lab';
import { DIVIDER_NAME, formatDateTime, isMenuDivider, MSG_TYPES } from 'utils';
import { parse } from 'query-string';
import {
  Confirmation,
  CustomButton,
  SelectIcon,
  Title
} from 'components/common';

const defaultSize = 'small';
const defaultSpacing = 2;
const defaultSx = { width: '100%', background: 'white' };

const formDefaultValues = {
  parent_id: 0,
  parent_name: '',
  name: '',
  icon_url: '',
  url: '',
  sort: 0,
  publish: true,
  is_divider: false
};

const schema = yup
  .object({
    name: yup.string().required(resources.menu.nameIsRequired),
    url: yup.string().when('parent_id', {
      is: v => v > 0,
      then: s => s.required(resources.menu.urlIsRequired)
    })
  })
  .required();

const ModifyMenu = ({ isAdd }) => {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    menuConfig,
    modifyMenu: { loading, message: modifyMenuMessage },
    getMenuById: { menu, message: getMenuMessage }
  } = useSelector(state => state.menu);

  const [pageTitle] = useState(
    isAdd ? resources.menu.addPageTitle : resources.menu.updatePageTitle
  );
  const [getMenuError, setGetMenuError] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [preName, setPreName] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    getValues,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: formDefaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  // Clear all when unmount.
  useEffect(() => {
    return () => dispatch(menuAction.clearModifyMenu());
  }, []);

  // Lấy id từ route.
  useEffect(() => {
    if (location.hash) {
      const { id, parent_id } = parse(location.hash, { parseNumbers: true });
      if (id) {
        dispatch(menuAction.getMenuById.request({ id }));
      } else if (parent_id > 0) {
        setValue('parent_id', parent_id);
        getParentInfo(parent_id);
      }
    }
  }, []);

  // Reset form nếu lấy được data.
  useEffect(() => {
    if (menu) {
      const is_divider = isMenuDivider(menu);
      reset({ ...formDefaultValues, ...menu, is_divider });
      getParentInfo(menu.parent_id);
    }
  }, [menu]);

  useEffect(() => {
    if (watch('is_divider')) {
      const preName = getValues('name');
      setPreName(preName);
      setValue('name', DIVIDER_NAME);
    } else {
      setValue('name', preName);
    }
  }, [watch('is_divider')]);

  // Thông báo lấy data.
  useEffect(() => {
    if (getMenuMessage.content) {
      const { type, content } = getMenuMessage;
      if (type === MSG_TYPES.ERROR) {
        setGetMenuError(true);
        toast(content, { type });
      } else {
        setGetMenuError(false);
      }
    }
  }, [getMenuMessage]);

  // Thông báo Add/Update.
  useEffect(() => {
    if (modifyMenuMessage.content) {
      const { type, content } = modifyMenuMessage;
      toast(content, { type });

      if (modifyMenuMessage.type === MSG_TYPES.SUCCESS) {
        if (isAdd) {
          setOpenConfirm(true);
        } else if (menu) {
          dispatch(menuAction.getMenuById.request({ id: menu.id }));
        }
      }
    }
  }, [modifyMenuMessage]);

  const getParentInfo = id => {
    const parent = menuConfig[id];
    if (parent) {
      setValue('parent_name', parent.name || '');
    }
  };

  const onSubmit = data => {
    if (isAdd) {
      dispatch(menuAction.addMenu.request(data));
    } else {
      dispatch(menuAction.updateMenu.request(data));
    }
  };

  const onConfirmAdd = () => {
    // Giữ lại thông tin parent.
    const { parent_id, parent_name } = getValues();
    reset({ ...formDefaultValues, parent_id, parent_name });
    setOpenConfirm(false);
  };

  const onBackToList = () => {
    router.back();
  };

  const disabledSubmit = () => {
    if (isAdd) {
      return !isDirty;
    } else {
      return getMenuError || (!getMenuError && !isDirty);
    }
  };

  const onIconChange = icon => {
    setValue('icon_url', icon, { shouldDirty: true });
  };

  return (
    <>
      <Head>
        <title>{`${resources.menu.pageTitle} | ${pageTitle}`}</title>
      </Head>

      <>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Page
            BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}
          >
            <Stack spacing={defaultSpacing} sx={{ maxWidth: 500 }}>
              <TextField
                sx={defaultSx}
                label="Tên menu cấp cha"
                size={defaultSize}
                disabled
                value={watch('parent_name')}
              />

              <Controller
                name="is_divider"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox {...field} checked={field.value} />}
                    label="Là phân cách mục lục?"
                  />
                )}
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
                    inputProps={{ maxLength: 100 }}
                    disabled={watch('is_divider')}
                  />
                )}
              />

              <SelectIcon
                sx={defaultSx}
                label="Icon"
                value={watch('icon_url')}
                onChange={onIconChange}
              />

              <Controller
                name="url"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    sx={defaultSx}
                    label="Url"
                    size={defaultSize}
                    error={!!errors.url}
                    helperText={errors.url?.message}
                    inputProps={{ maxLength: 256 }}
                  />
                )}
              />

              <Controller
                name="sort"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    sx={defaultSx}
                    label="Sắp xếp"
                    size={defaultSize}
                    type="number"
                  />
                )}
              />

              {menu && (
                <TextField
                  value={formatDateTime(watch('created'))}
                  sx={defaultSx}
                  label="Ngày tạo"
                  size={defaultSize}
                  disabled
                />
              )}

              <Stack
                spacing={defaultSpacing}
                direction="row"
                justifyContent="space-between"
              >
                <CustomButton
                  content="Lưu"
                  type="submit"
                  loading={loading}
                  disabled={disabledSubmit()}
                />

                <CustomButton
                  content="Quay lại"
                  theme="buttonBackSm"
                  onClick={onBackToList}
                />
              </Stack>
            </Stack>
          </Page>
        </form>

        <Confirmation
          title="Xác nhận tiếp tục thêm mới"
          content={`Chọn "Xác nhận" để tiếp tục thêm mới, "Hủy" để quay về danh sách`}
          onConfirm={onConfirmAdd}
          onCancel={onBackToList}
          open={openConfirm}
        />
      </>
    </>
  );
};

export default ModifyMenu;
