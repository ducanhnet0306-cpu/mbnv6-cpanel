import { stringify } from 'query-string';
import {
  FormControlLabel,
  Stack,
  TextField,
  Dialog,
  DialogTitle,
  DialogActions,
  DialogContent,
  Typography,
  FormControl,
  Checkbox
} from '@mui/material';
import { FilterKeys } from 'utils';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { userCpanelAction } from 'redux/actions';
import { BackdropLoading, Confirmation, SelectFilter } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';
import {
  Box,
  BreadCrumb,
  ButtonFilterWrapper,
  EachRowFilterWrapper,
  Page
} from 'components/layout/common';
import { useIsMobile } from 'hooks';
import FilterButton from 'components/common/filter-button';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';

// define hardcode data
const defaultSize = 'small';
const defaultSx = { width: 300, background: 'white' };
const BC_data = [{ label: 'Nhân viên' }];
const defaultSxFilterInput = { width: 550 };

const KeywordTypeFilter_Item = [
  { value: 'phone', label: 'Số điện thoại đăng nhập' },
  { value: 'mobile', label: 'Số điện thoại liên hệ' },
  { value: 'user_name', label: 'Tên đăng nhập' },
  { value: 'code', label: 'Mã nhân viên' }
];
const StatusFilter_Item = [
  { value: 0, label: 'Tất cả' },
  { value: 1, label: 'Không hiệu lực' }, // BE has changed (1-disable)
  { value: 2, label: 'Hiệu lực' } // BE has changed (2-enable)
];
const RoleFilter_Attribute = { value: 'id', label: 'name' };

const limit = 20;

// Main

export default function UsersCpanels() {
  // state
  const router = useRouter();

  const dispatch = useDispatch();

  const { getRoles, getCpanels, deleteCpanel } = useSelector(x => x.userCpanel);

  const { result: roleList } = getRoles;
  const { result: cpanelList } = getCpanels;

  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  // Thông tin advanced filter.
  const [openAdvancedFilter, setOpenAdvancedFilter] = useState(false);
  const [oldFilter, setOldFilter] = useState(null);

  const defaultValues = {
    keyword_type: KeywordTypeFilter_Item[0].value,
    keyword: '',
    status: StatusFilter_Item[0].value,
    role_id: 0,
    offset: 0,
    is_sales: false,
    is_sales_lead: false,
    is_sales_account: false
  };

  const { control, reset, handleSubmit, setValue, getValues, watch } = useForm({
    defaultValues,
    mode: 'onBlur'
  });

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useIsMobile();

  // effect
  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.UsersCpanels)
    );
    if (dataFilter) {
      const data = { ...defaultValues, ...dataFilter };
      reset(data);
      handleSearch(data, data.offset);
    }
  }, []);

  useEffect(() => {
    dispatch(userCpanelAction.getRoles.request());

    return () => dispatch(userCpanelAction.resetState);
  }, []);

  // Handle error of getRoles action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getRoles;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getRoles.message]);

  // Handle error of getCpanels action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = getCpanels;
    if (!loading && type) {
      toast.error(message);
    }
  }, [getCpanels.loading]);

  // Handle error of deleteCpanel action
  useEffect(() => {
    const {
      message: { type, message },
      loading
    } = deleteCpanel;
    if (!loading && type) {
      toast.error(message);
    }
  }, [deleteCpanel.loading]);

  // Handle success of deleteCpanel action
  useEffect(() => {
    const data = getValues();
    const { result } = deleteCpanel;
    if (result) {
      const { message } = result;
      toast.success(message);
      let offset = data.offset;
      let shouldPrevPage = cpanelList.items.length < 2 && offset > 0;
      if (shouldPrevPage) {
        offset -= limit;
      }
      handleSearch(data, offset);
    }
  }, [deleteCpanel.result]);

  // delete popup
  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const onConfirmDelete = id => {
    setOpenConfirmation(false);
    dispatch(userCpanelAction.deleteCpanel.request({ id }));
  };
  const onCancelDelete = () => {
    setOpenConfirmation(false);
    setIdToDelete(null);
  };

  // define column of table
  const columns = useMemo(() => {
    return [
      { id: 'index', type: 'index', label: 'STT', minWidth: 70 },
      { id: 'phone', label: 'Điện thoại', minWidth: 140 },
      { id: 'code', label: 'Mã nhân viên', minWidth: 140 },
      {
        id: 'phone_ext',
        label: 'Số tổng đài',
        minWidth: 170
      },
      {
        id: 'user_name',
        label: 'Tên đăng nhập',
        minWidth: 170
      },
      {
        id: 'crm_roles_name',
        label: 'Nhóm',
        minWidth: 170
      },
      {
        id: 'is_sales_lead',
        label: 'Sale Lead',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'is_sales_account',
        label: 'Sale Account',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'enabled',
        label: 'Hiệu lực',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'fn',
        label: 'Chức năng',
        minWidth: 180,
        align: 'right',
        render: item => (
          <>
            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <CustomButton
                sx={{ background: '#0096FF' }}
                width={70}
                content="Sửa"
                onClick={() =>
                  router.push(router.pathname + '/edit#user_id=' + item.id)
                }
              />
              <CustomButton
                sx={{ background: '#47B5FF' }}
                width={70}
                content="Vai trò"
                onClick={() => {
                  router.push('/users/user-role#id=' + item.id);
                }}
              />
              <CustomButton
                sx={{ background: '#47c4ff' }}
                width={70}
                content="Xóa"
                onClick={() => {
                  onDelete(item.id);
                }}
              />
            </Stack>
          </>
        )
      }
    ];
  }, []);

  // function

  function handleChange(type) {
    if (type === 'page') {
      return v => {
        const offset = (v - 1) * limit;
        const data = getValues();
        handleSearch(data, offset);
      };
    }
    return v => setValue(type, v);
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  function handleSearch(data, offset) {
    setValue('offset', offset);
    const filterParams = { ...data, offset };

    dispatch(userCpanelAction.getCpanels.request(filterParams));

    localStorage.setItem(FilterKeys.UsersCpanels, JSON.stringify(filterParams));

    router.push(
      {
        pathname: '/users-cpanels',
        hash: stringify(filterParams)
      },
      undefined,
      { shallow: true }
    );
  }

  const onClickAdvancedFilter = () => {
    setOldFilter(getValues());
    setOpenAdvancedFilter(true);
  };

  const onClickCloseAdvancedFilter = () => {
    reset(oldFilter);
    setOldFilter(undefined);
    setOpenAdvancedFilter(false);
  };

  const resetAdvancedFilter = () => {
    reset({ ...defaultValues });
  };

  const applyAdvancedFilter = () => {
    const data = getValues();
    onSubmit(data);
    setOpenAdvancedFilter(false);
  };

  const onSubmit = data => {
    handleSearch(data, 0);
  };

  const renderAdvancedFilter = () => (
    <>
      <Stack
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems="center"
        justifyContent="center"
        marginTop={1}
      >
        <SelectFilter
          label="Trạng thái"
          value={watch('status')}
          onChange={v => setValue('status', v)}
          dataSource={StatusFilter_Item}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        />

        <SelectFilter
          label="Vai trò"
          value={watch('role_id')}
          onChange={v => setValue('role_id', v)}
          dataSource={roleList}
          size={defaultSize}
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          attribute={RoleFilter_Attribute}
        />

        <Stack
          direction="row"
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={watch('is_sales')}
                onChange={e => setValue('is_sales', e.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
              />
            }
            label="NVKD"
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={watch('is_sales_lead')}
                onChange={e => setValue('is_sales_lead', e.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
                disabled={watch('is_sales_account') ? true : false}
              />
            }
            label="Lead"
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={watch('is_sales_account')}
                onChange={e => setValue('is_sales_account', e.target.checked)}
                inputProps={{ 'aria-label': 'controlled' }}
                sx={{ width: 50 }}
                disabled={watch('is_sales_lead') ? true : false}
              />
            }
            label="Account"
          />
        </Stack>
      </Stack>
    </>
  );

  // Loading initial
  if (getRoles.loading || !roleList) {
    return <BackdropLoading loading={getRoles.loading} />;
  }

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <BackdropLoading loading={getCpanels.loading} />
      {/* Filter */}
      <Stack mb={1}>
        <Dialog
          open={openAdvancedFilter}
          onClose={onClickCloseAdvancedFilter}
          fullWidth={isMobile ? false : true}
          fullScreen={isMobile ? true : false}
          scroll="body"
        >
          <Stack p="0 16px 0 16px">
            <DialogTitle sx={{ padding: '8px 16px' }}>
              <Stack
                spacing={2}
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                {isMobile ? (
                  <ArrowBackIosIcon
                    onClick={onClickCloseAdvancedFilter}
                    sx={{ cursor: 'pointer' }}
                  />
                ) : (
                  <div></div>
                )}

                <Typography
                  variant="h6"
                  sx={{ padding: '6px 8px' }}
                  fontWeight="bold"
                >
                  Bộ lọc
                </Typography>

                <Typography
                  component="span"
                  onClick={resetAdvancedFilter}
                  variant="subtitle1"
                  fontSize="16px"
                  sx={{
                    color: '#ff641e',
                    cursor: 'pointer'
                  }}
                >
                  Xóa bộ lọc
                </Typography>
              </Stack>
            </DialogTitle>

            <DialogContent sx={{ maxHeight: 450 }}>
              {renderAdvancedFilter()}
            </DialogContent>

            <DialogActions sx={{ justifyContent: 'center' }}>
              <CustomButton
                content="Áp dụng"
                width={defaultSx.width}
                onClick={applyAdvancedFilter}
                sx={{ borderRadius: '24px' }}
              />
            </DialogActions>
          </Stack>
        </Dialog>
      </Stack>
      <form onSubmit={handleSubmit(onSubmit)}>
        <>
          <Stack
            direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            alignItems="center"
          >
            <EachRowFilterWrapper isMobile={isMobile}>
              {!isMobile ? (
                <FilterButton onClick={onClickAdvancedFilter} />
              ) : (
                ''
              )}
              <FormControl sx={defaultSx}>
                <SelectFilter
                  sx={!isMobile ? { flexBasis: '20%' } : defaultSx}
                  size={defaultSize}
                  dataSource={KeywordTypeFilter_Item}
                  label="Loại từ khóa"
                  onChange={handleChange('keyword_type')}
                  value={watch('keyword_type')}
                />
              </FormControl>

              <FormControl sx={defaultSx}>
                <Controller
                  name="keyword"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      size={defaultSize}
                      sx={!isMobile ? { flexBasis: '20%' } : defaultSx}
                      label="Từ khóa"
                      variant="outlined"
                      placeholder="Nhập vào từ khóa"
                      onChange={handleBlur}
                      value={watch('keyword')}
                    />
                  )}
                />
              </FormControl>

              <ButtonFilterWrapper>
                <CustomButton
                  type="submit"
                  theme="buttonSearchSm"
                  content="Tìm kiếm"
                  showOnlyStartIcon={isMobile}
                  sx={!isMobile ? null : { width: '34px' }}
                />

                <CustomButton
                  content="Thêm mới"
                  theme="buttonCreateSm"
                  onClick={() => router.push(router.pathname + '/add')}
                  sx={!isMobile ? null : { width: '34px' }}
                  showOnlyStartIcon={isMobile}
                />

                {!isMobile && (
                  <CustomButton
                    content="Chuyển chăm sóc hàng loạt"
                    onClick={() => router.push('/manage-transfer')}
                  />
                )}

                {isMobile ? (
                  <FilterButton onClick={onClickAdvancedFilter} />
                ) : (
                  ''
                )}
              </ButtonFilterWrapper>

              {isMobile && (
                <CustomButton
                  content="Chuyển chăm sóc hàng loạt"
                  onClick={() => router.push('/manage-transfer')}
                />
              )}
            </EachRowFilterWrapper>
          </Stack>
        </>
      </form>

      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, marginTop: 24, overflow: 'visible' }}
      >
        <SimpleTable
          total={cpanelList?.total}
          columns={columns}
          rows={cpanelList?.items}
          page={1 + Math.floor(watch('offset') / limit)}
          count={Math.ceil(cpanelList?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Box>
      {/* Confirmations */}
      <Confirmation
        title="Xác nhận xóa"
        content="Bạn chắc chắn muốn xóa chứ?"
        open={openConfirmation}
        data={idToDelete}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}
      />
    </Page>
  );
}
