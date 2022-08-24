import { filterAction } from 'redux/actions';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { TextField, Stack, useMediaQuery } from '@mui/material';
import { useRouter } from 'next/router';
import { DeviceWidth, MSG_TYPES } from 'utils';
import { toast } from 'react-toastify';
import {
  BackdropLoading,
  Confirmation,
  CustomButton,
  SimpleTable,
  SimpleButtonGroup
} from 'components/common';
import { parse, stringify } from 'query-string';
import { MoreVert } from '@mui/icons-material';
import { BreadCrumb, Box, Page } from 'components/layout/common';
import Head from 'next/head';

const defaultSize = 'small';
const defaultSpacing = 3;
const defaultSx = { width: 250 };
const BC_data = [{ label: 'Danh sách bộ lọc' }];

function Filters() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { filters, loading, message, refesh } = useSelector(
    state => state.filter
  );
  const [keyword, setKeyword] = useState('');
  const [openConfirmation, setOpenConfirmation] = useState(false);
  const [idToDelete, setIdToDelete] = useState(null);

  // Khi màn hình có width < DeviceWidth.Mobile thì isMobile là true
  const isMobile = useMediaQuery(`(max-width:${DeviceWidth.Mobile}px)`);
  // Khi màn hình xoay ngang có height < DeviceWidth.Mobile thì isMobileHorizontal là true
  const isMobileHorizontal = useMediaQuery(
    `(max-height:${DeviceWidth.Mobile}px)`
  );

  const onDelete = id => {
    setOpenConfirmation(true);
    setIdToDelete(id);
  };
  const handleClose = () => {
    setOpenConfirmation(false);
    setIdToDelete(0);
  };
  const buttonGroup = id => [
    {
      nameButton: 'Xóa',
      onClick: () => onDelete(id)
    },
    {
      nameButton: 'Sửa',
      path: {
        pathname: '/filters/update',
        hash: stringify({ id: id })
      },
      isRouter: true
    }
  ];

  const renderFunction = item => {
    const { id } = item;
    return (
      <>
        <Stack
          direction="row"
          spacing={defaultSpacing}
          alignItems="center"
          justifyContent="flex-end"
        >
          <CustomButton
            width={120}
            content="Thiết lập khoảng giá trị"
            onClick={() =>
              router.push(
                {
                  pathname: '/filters/filter-ranges',
                  hash: stringify({ id })
                },
                undefined,
                { shallow: true }
              )
            }
          />
          <SimpleButtonGroup
            buttonGroup={buttonGroup(id)}
            height={20}
            width={20}
            minWidth={1}
            padding={0}
            borderRadius="50%"
            startIcon={<MoreVert sx={{ color: 'white' }} />}
          />
        </Stack>
      </>
    );
  };
  const columns = [
    {
      label: 'Stt',
      id: 'index',
      align: 'center',
      minWidth: 70
    },
    {
      label: 'Mã',
      id: 'code',
      minWidth: 70
    },
    {
      label: 'Tên',
      id: 'name',
      minWidth: 70
    },
    {
      label: 'Nhãn',
      id: 'label',
      minWidth: 70
    },
    {
      label: 'Trường dữ liệu',
      id: 'field_name',
      minWidth: 70
    },
    {
      label: 'Popup',
      id: 'popup',
      minWidth: 70,
      type: 'checkbox'
    },
    {
      label: 'Thao tác',
      id: 'actions',
      align: 'right',
      render: item => renderFunction(item)
    }
  ];

  useEffect(() => {
    if (location.hash) {
      var params = parse(location.hash, { parseNumbers: true });
      setKeyword(params?.keyword);
      fetchFilters(params);
    }
  }, []);

  useEffect(() => {
    if (
      message !== null &&
      (message.type === MSG_TYPES.ERROR || message.type === MSG_TYPES.SUCCESS)
    ) {
      let { type, content } = message;
      toast(content, { type });
      dispatch(filterAction.cleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (refesh) {
      fetchFilters({ keyword: keyword });
    }
  }, [refesh]);

  const fetchFilters = params => {
    dispatch(filterAction.getFilters.request({ keyword: params.keyword }));
  };

  const onFetchFiltersHandler = () => {
    const params = {
      keyword: keyword
    };
    router.push(
      {
        pathname: '/filters',
        hash: stringify(params)
      },
      undefined,
      { shallow: true }
    );

    fetchFilters(params);
  };

  const onAddFilterHandler = () => {
    router.push(
      {
        pathname: '/filters/update'
      },
      undefined,
      { shallow: true }
    );
  };

  const onDeleteFilterHandler = () => {
    dispatch(filterAction.deleteFilter.request({ id: idToDelete }));
    handleClose();
  };

  return (
    <>
      <Head>
        <title>Danh sách bộ lọc</title>
      </Head>
      <BackdropLoading loading={loading} />
      <Page BreadcrumbRender={<BreadCrumb options={BC_data} />}>
        <CustomButton
          theme="buttonCreateSm"
          content="Thêm mới"
          onClick={onAddFilterHandler}
        />
        <br />
        <Box fullWidth>
          <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
            <TextField
              label="Từ khóa"
              placeholder="Nhập từ khóa"
              value={keyword}
              size={defaultSize}
              sx={defaultSx}
              onChange={e => setKeyword(e.target.value)}
            />
            <CustomButton
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
              onClick={() => onFetchFiltersHandler()}
            />
          </Stack>
        </Box>
        <Box
          fullWidth
          isPadding={false}
          style={{
            marginBottom: -24,
            overflow: isMobileHorizontal ? 'visible' : 'hidden'
          }}
        >
          <SimpleTable columns={columns} rows={filters} />

          {/* Confirmations */}
          <Confirmation
            title="Xác nhận xóa"
            content="Bạn chắc chắn muốn xóa chứ?"
            open={openConfirmation}
            data={idToDelete}
            onConfirm={onDeleteFilterHandler}
            onCancel={handleClose}
          />
        </Box>
      </Page>
    </>
  );
}
export default Filters;
