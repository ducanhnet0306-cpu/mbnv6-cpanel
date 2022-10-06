import { parse, stringify } from 'query-string';
import AddIcon from '@mui/icons-material/Add';
import {
  Backdrop,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Stack,
  TextField
} from '@mui/material';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userCpanelAction } from 'redux/actions';
import { BackdropLoading, Confirmation, SelectFilter } from 'components/common';
import SimpleTable from 'components/common/simple-table-design';
import CustomButton from 'components/common/custom-button';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import { useIsMobile } from 'hooks';

// define hardcode data
const defaultSize = 'small';
const defaultSx = { width: 250 };
const BC_data = [{ label: 'Nhân viên' }];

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

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const {
      keyword_type,
      keyword,
      status,
      role_id,
      offset,
      is_sales,
      is_sales_lead,
      is_sales_account
    } = parse(location.hash);
    return {
      keyword_type: keyword_type || KeywordTypeFilter_Item[0].value,
      keyword: keyword || '',
      status: +status || StatusFilter_Item[0].value,
      role_id: +role_id > 0 ? +role_id : 0,
      offset: +offset || 0,
      is_sales: false,
      is_sales_lead: false,
      is_sales_account: false
    };
  });

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useIsMobile();

  // effect

  useEffect(() => {
    dispatch(userCpanelAction.getRoles.request());

    if (Object.keys(parse(location.hash)).length > 0) {
      handleSearch({});
    }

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
  }, [getRoles.loading]);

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
    const { result } = deleteCpanel;
    if (result) {
      const { message } = result;
      toast.success(message);
      let offset = input.offset;
      let shouldPrevPage = cpanelList.items.length < 2 && offset > 0;
      if (shouldPrevPage) {
        offset -= limit;
      }
      handleSearch({ recall: !shouldPrevPage, offset });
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
        id: 'user_name',
        label: 'Tên đăng nhập',
        minWidth: 170
      },
      {
        id: 'is_sales',
        label: 'NVKD',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'is_sales_lead',
        label: 'Lead',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'is_sales_account',
        label: 'Account',
        minWidth: 70,
        align: 'center',
        type: 'checkbox'
      },
      {
        id: 'enabled',
        label: 'Trạng thái',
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
                width={70}
                content="Sửa"
                onClick={() =>
                  router.push(router.pathname + '/edit#user_id=' + item.id)
                }
              />
              <CustomButton
                width={70}
                content="Vai trò"
                onClick={() => {
                  router.push('/users/user-role#id=' + item.id);
                }}
              />
              <CustomButton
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
      return v => handleSearch({ offset: (v - 1) * limit });
    }
    return v => setInput({ ...input, [type]: v });
  }

  function handleBlur(e) {
    handleChange('keyword')(e.target.value);
  }

  function handleSearch({ recall = false, offset = -1 }) {
    if (recall) {
      dispatch(userCpanelAction.getCpanels.request(currentParamsRef.current));
      return;
    }

    const {
      keyword_type,
      keyword,
      status,
      role_id,
      is_sales,
      is_sales_lead,
      is_sales_account
    } = input;
    let buildParams = {
      keyword_type,
      keyword,
      status,
      role_id: +role_id,
      offset: input.offset,
      is_sales: is_sales,
      is_sales_lead: is_sales_lead,
      is_sales_account: is_sales_account
    };
    if (offset >= 0) {
      handleChange('offset')(offset);
      buildParams.offset = offset;
    }
    currentParamsRef.current = { ...buildParams };
    dispatch(userCpanelAction.getCpanels.request(buildParams));

    router.push('#' + stringify(buildParams), undefined, { shallow: true });
  }

  // Loading initial
  if (getRoles.loading || !roleList) {
    return <BackdropLoading loading={getRoles.loading} />;
  }

  return (
    <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
      <CustomButton
        content="Thêm mới"
        theme="buttonCreateSm"
        onClick={() => router.push(router.pathname + '/add')}
        sx={{ marginBottom: '10px' }}
      />

      <BackdropLoading loading={getCpanels.loading} />
      <Box fullWidth>
        {/* Filter */}
        <Stack
          direction={!isMobile ? { xs: 'column', sm: 'row' } : 'column'}
          spacing={{ xs: 1, sm: 2, md: 2 }}
          alignItems="center"
        >
          <SelectFilter
            sx={!isMobile ? { flexBasis: '20%' } : defaultSx}
            size={defaultSize}
            dataSource={KeywordTypeFilter_Item}
            label="Loại từ khóa"
            onChange={handleChange('keyword_type')}
            value={input.keyword_type}
          />

          <TextField
            size={defaultSize}
            sx={!isMobile ? { flexBasis: '20%' } : defaultSx}
            label="Từ khóa"
            variant="outlined"
            placeholder="Nhập vào từ khóa"
            onBlur={handleBlur}
            defaultValue={input.keyword}
          />

          <SelectFilter
            sx={!isMobile ? { flexBasis: '20%' } : defaultSx}
            size={defaultSize}
            dataSource={StatusFilter_Item}
            label="Trạng thái"
            onChange={handleChange('status')}
            value={input.status}
          />

          <SelectFilter
            sx={!isMobile ? { flexBasis: '20%' } : defaultSx}
            size={defaultSize}
            dataSource={roleList}
            label="Vai trò"
            onChange={handleChange('role_id')}
            value={input.role_id}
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
                  checked={input.is_sales}
                  onChange={e =>
                    setInput({ ...input, is_sales: e.target.checked })
                  }
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={{ width: 50 }}
                />
              }
              label="NVKD"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={input.is_sales_lead}
                  onChange={e =>
                    setInput({ ...input, is_sales_lead: e.target.checked })
                  }
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={{ width: 50 }}
                  disabled={input.is_sales_account ? true : false}
                />
              }
              label="Lead"
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={input.is_sales_account}
                  onChange={e =>
                    setInput({ ...input, is_sales_account: e.target.checked })
                  }
                  inputProps={{ 'aria-label': 'controlled' }}
                  sx={{ width: 50 }}
                  disabled={input.is_sales_lead ? true : false}
                />
              }
              label="Account"
            />
          </Stack>
          <CustomButton
            theme="buttonSearchSm"
            content="Tìm kiếm"
            onClick={() => handleSearch({ offset: 0, recall: false })}
          />
        </Stack>
      </Box>
      <Box
        fullWidth
        isPadding={false}
        style={{ marginBottom: -14, overflow: 'visible' }}
      >
        <SimpleTable
          total={cpanelList?.total}
          columns={columns}
          rows={cpanelList?.items}
          page={1 + Math.floor(input?.offset / limit)}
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
