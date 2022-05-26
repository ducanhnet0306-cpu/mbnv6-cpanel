import { parse, stringify } from 'query-string';
import AddIcon from '@mui/icons-material/Add';
import {
  Backdrop,
  Button,
  CircularProgress,
  Stack,
  TextField
} from '@mui/material';
import SimpleTable from 'components/common/simpletable';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { userCpanelAction } from 'redux/actions';
import { SelectFilter } from 'components/common';

// define hardcode data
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

  const currentParamsRef = useRef({});

  const [input, setInput] = useState(() => {
    const { keyword_type, keyword, status, role_id, offset } = parse(
      location.hash,
    );
    return {
      keyword_type: keyword_type || KeywordTypeFilter_Item[0].value,
      keyword: keyword || '',
      status: +status || StatusFilter_Item[0].value,
      role_id: +role_id > 0 ? +role_id : 0,
      offset: +offset || 0
    };
  });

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

  // define column of table
  const columns = useMemo(() => {
    function handleDelete(id) {
      let text = 'Bạn có chắc sẽ thực hiện xóa chứ?';
      if (!confirm(text)) {
        return;
      }
      dispatch(userCpanelAction.deleteCpanel.request({ id }));
    }

    return [
      { id: 'index', type: 'index', label: 'STT', minWidth: 70 },
      { id: 'code', label: 'Mã nhân viên', minWidth: 140 },
      { id: 'phone', label: 'Số điện thoại đăng nhập', minWidth: 140 },
      { id: 'user_name', label: 'Tên đăng nhập', minWidth: 170 },
      { id: 'full_name', label: 'Họ & tên', minWidth: 180 },
      { id: 'mobile', label: 'Số điện thoại liên hệ', minWidth: 170 },
      { id: 'zalo', label: 'Zalo', minWidth: 170 },
      { id: 'skype', label: 'Skype', minWidth: 170 },
      { id: 'adbooking', label: 'Adbooking', minWidth: 170 },
      { id: 'agency', label: 'Agency', minWidth: 170 },
      { id: 'is_sales', label: 'NVKD', minWidth: 80, type: 'checkbox' },
      { id: 'created', label: 'Ngày tạo', minWidth: 170, type: 'datetime' },
      { id: 'updated', label: 'Cập nhật', minWidth: 170, type: 'datetime' },
      {
        id: 'fn',
        label: 'Chức năng',
        minWidth: 180,
        align: 'center',
        render: item => (
          <>
            <Stack direction="row" spacing={2} justifyContent="center">
              <Button
                color="warning"
                size="small"
                variant="contained"
                onClick={() =>
                  router.push(router.pathname + '/edit#user_id=' + item.id)
                }
              >
                Sửa
              </Button>
              <Button
                color="success"
                size="small"
                variant="contained"
                onClick={() => {
                  router.push('/users/user-role#id=' + item.id);
                }}
              >
                Vai trò
              </Button>
              <Button
                color="error"
                size="small"
                variant="contained"
                onClick={() => {
                  handleDelete(item.id);
                }}
              >
                Xóa
              </Button>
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

    const { keyword_type, keyword, status, role_id } = input;
    let buildParams = {
      keyword_type,
      keyword,
      status,
      role_id: +role_id,
      offset: input.offset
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
    return (
      <Backdrop
        sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1 }}
        open
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    );
  }

  return (
    <Stack sx={{ mt: 2, overflow: 'hidden' }}>
      {/* Title */}
      <Stack gap={2} direction="row">
        <h1>Quản lý tài khoản nhân viên</h1>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => router.push(router.pathname + '/add')}
        >
          Thêm mới
        </Button>
      </Stack>
      <br />

      {/* Filter */}
      <Stack sx={{ mb: 2 }} gap={2} direction="row" flexWrap="wrap">
        <SelectFilter
          dataSource={KeywordTypeFilter_Item}
          label="Loại từ khóa"
          onChange={handleChange('keyword_type')}
          value={input.keyword_type}
        />

        <TextField
          sx={{ m: 1, flexBasis: '20%' }}
          label="Từ khóa"
          variant="outlined"
          placeholder="Nhập vào từ khóa"
          onBlur={handleBlur}
          defaultValue={input.keyword}
        />

        <SelectFilter
          dataSource={StatusFilter_Item}
          label="Trạng thái"
          onChange={handleChange('status')}
          value={input.status}
        />

        <SelectFilter
          dataSource={roleList}
          label="Vai trò"
          onChange={handleChange('role_id')}
          value={input.role_id}
          attribute={RoleFilter_Attribute}
        />

        <Button
          sx={{ m: 1 }}
          variant="contained"
          onClick={() => handleSearch({ offset: 0 })}
        >
          Tìm kiếm
        </Button>
      </Stack>

      {/* Table */}
      <Stack sx={{ flex: 1, overflow: 'auto' }}>
        <SimpleTable
          columns={columns}
          rows={cpanelList?.items}
          page={1 + Math.floor(input?.offset / limit)}
          count={Math.ceil(cpanelList?.total / limit)}
          onPageChange={handleChange('page')}
        />
      </Stack>
    </Stack>
  );
}
