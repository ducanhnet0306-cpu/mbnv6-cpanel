import { yupResolver } from '@hookform/resolvers/yup';
import {
  BackdropLoading,
  ComboBox,
  CustomButton,
  Modal,
  SelectFilter,
  SimpleTable
} from 'components/common';
import { Box, BreadCrumb, Page } from 'components/layout/common';
import Head from 'next/head';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { mappingAction } from 'redux/actions';
import * as yup from 'yup';
import { FilterKeys, MSG_TYPES, MappingStatus, SiteIds, websites } from 'utils';
import { Stack, Typography } from '@mui/material';
import { useIsMobile } from 'hooks';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import { useRouter } from 'next/router';

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 20;

const MappingStatusData = [
  { id: MappingStatus.All, name: 'Tất cả' },
  { id: MappingStatus.Mapped, name: 'Đã mapping' },
  { id: MappingStatus.NotMapped, name: 'Chưa mapping' }
];

const defaultValues = {
  from_site_id: 0,
  to_site_id: SiteIds.Muaban,
  from_systable_id: 0,
  status: MappingStatus.All,
  offset: 0,
  limit: defaultLimit
};

const schema = yup.object({});

const SysCodeMappings = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isMobile = useIsMobile();

  const {
    sites: fromSites,
    sysTables: fromSysTables,
    getSysCodeMappings: { loading, total, sysCodeMappings, message },
    mappingSysCode
  } = useSelector(state => state.mapping);

  const [fromSysTable, setFromSysTable] = useState(null);
  // Mặc định site đích là Muaban.
  const [toSite] = useState(() =>
    websites.find(s => s.value === SiteIds.Muaban)
  );
  const [openMappingModal, setOpenMappingModal] = useState(false);
  const [selectedSysCode, setSelectSysCode] = useState(null);

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  useEffect(() => {
    return () => dispatch(mappingAction.resetState());
  }, []);

  useEffect(() => {
    // Hiện tại chỉ reset form value dựa vào localStorage, không fetch data.
    // Nếu đổi logic fetch data cần set giá trị cho `fromSysTable` đúng để khi lấy
    // syscodes to mapping không bị sai logic.
    const searchHistory = JSON.parse(localStorage.getItem(FilterKeys.SysCodeMapping));
    if (searchHistory) {
      setSelectSysTable(searchHistory.from_systable_id);
      reset({ ...defaultValues, ...searchHistory });
    }
  }, []);

  useEffect(() => {
    if (fromSites.length === 0) {
      dispatch(mappingAction.getSites.request());
    }
  }, []);

  useEffect(() => {
    const from_site_id = watch('from_site_id');
    if (from_site_id > 0) {
      dispatch(mappingAction.getSysTables.request({ site_id: from_site_id }));
    }
  }, [watch('from_site_id')]);

  useEffect(() => {
    const { type, content } = message;
    if (content) {
      toast(content, { type });
    }
  }, [message]);

  useEffect(() => {
    const { type, content } = mappingSysCode.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      getDataTable(data);
      onCloseMappingModal();
    }
  }, [mappingSysCode]);

  const setSelectSysTable = from_systable_id => {
    const fromSysTable = fromSysTables.find(s => s.id === from_systable_id);
    setFromSysTable(fromSysTable);
  };

  const onSubmit = data => {
    setSelectSysTable(data.from_systable_id);
    const offset = 0;
    setValue('offset', offset);
    getDataTable({ ...data, offset });
  };

  const getDataTable = data => {
    router.push('#' + stringify(data));
    localStorage.setItem(FilterKeys.SysCodeMapping, JSON.stringify(data));
    dispatch(mappingAction.getSysCodeMappings.request(data));
  };

  const onPageChange = page => {
    const data = getValues();
    const offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    getDataTable({ ...data, offset });
  };

  const onClickMapping = row => {
    setOpenMappingModal(true);
    setSelectSysCode(row);
    getSysCodesToMapping(fromSysTable?.to_systable_id);
  };

  const getSysCodesToMapping = toSysTableId => {
    dispatch(
      mappingAction.getSysCodesToMapping.request({
        to_systable_id: toSysTableId
      })
    );
  };

  const onNextRow = () => {
    // Duyệt data (đã phân trang) hiện có, nếu đến dòng cuối thì quay lại từ đầu.
    const currentIndex = sysCodeMappings.indexOf(selectedSysCode);
    const nextIndex =
      currentIndex >= 0 && currentIndex < sysCodeMappings.length - 1
        ? currentIndex + 1
        : 0;

    const nextRow = sysCodeMappings[nextIndex];
    getSysCodesToMapping(fromSysTable.to_systable_id);
    setSelectSysCode(nextRow);
  };

  const onCloseMappingModal = () => {
    setOpenMappingModal(false);
    setSelectSysCode(null);
  };

  const renderButtons = row => (
    <Stack direction="row">
      <CustomButton content="Mapping" onClick={() => onClickMapping(row)} />
    </Stack>
  );

  const columns = [
    { id: 'from_syscode_code', label: 'Code', minWidth: 100 },
    { id: 'from_syscode_name', label: 'Hạng mục', minWidth: 200 },
    { id: 'to_syscode_name', label: 'Hạng mục mapping', minWidth: 70 },
    { id: 'fn', render: renderButtons }
  ];

  return (
    <>
      <Head>
        <title>Mapping</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: 'Mapping' }]} />}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack
            gap={2}
            direction={isMobile ? 'column' : 'row'}
            alignItems="center"
          >
            <SelectFilter
              label="Từ site"
              value={watch('from_site_id')}
              onChange={v => setValue('from_site_id', v)}
              attribute={{ value: 'id', label: 'name' }}
              dataSource={fromSites}
              sx={defaultSx}
              size={defaultSize}
            />

            <SelectFilter
              label="Từ bảng"
              value={watch('from_systable_id')}
              onChange={v => setValue('from_systable_id', v)}
              attribute={{ value: 'id', label: 'name' }}
              dataSource={fromSysTables}
              sx={defaultSx}
              size={defaultSize}
            />

            <SelectFilter
              label="Trạng thái"
              value={watch('status')}
              onChange={v => setValue('status', v)}
              attribute={{ value: 'id', label: 'name' }}
              dataSource={MappingStatusData}
              sx={defaultSx}
              size={defaultSize}
            />

            <CustomButton
              type="submit"
              content="Tìm kiếm"
              theme="buttonSearchSm"
              showOnlyStartIcon={isMobile}
            />
          </Stack>

          {fromSysTable && (
            <Typography variant="h5" sx={{ mt: 2 }}>
              Mapping đến bảng {fromSysTable?.to_systable_name} của site{' '}
              {toSite?.label}
            </Typography>
          )}
        </form>

        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, marginTop: 12, overflow: 'visible' }}
        >
          <SimpleTable
            rows={sysCodeMappings}
            columns={columns}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            total={total}
            onPageChange={onPageChange}
          />
        </Box>

        <MappingModal
          open={openMappingModal}
          selectedSysCode={selectedSysCode}
          onClose={onCloseMappingModal}
          onNextRow={onNextRow}
        />
      </Page>
    </>
  );
};

const MappingModal = ({ open, selectedSysCode, onClose, onNextRow }) => {
  const dispatch = useDispatch();

  const { sysCodeToMappings } = useSelector(state => state.mapping);

  const [toSysCodeId, setToSysCodeId] = useState(0);

  useEffect(() => {
    const toSysCode = sysCodeToMappings.find(
      sc => sc.id === selectedSysCode?.to_syscode_id
    );
    setToSysCodeId(toSysCode?.id || 0);
  }, [selectedSysCode, sysCodeToMappings]);

  const onMapping = data => {
    dispatch(mappingAction.mappingSysCode.request(data));
  };

  const renderMappingContent = () => (
    <Stack gap={2} alignItems="center">
      <ComboBox
        labelAttribute="name"
        valueAttribute="id"
        options={sysCodeToMappings}
        label="Hạng mục mapping"
        onChange={v => setToSysCodeId(v)}
        value={toSysCodeId}
        size={defaultSize}
        sx={defaultSx}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            {option.name}
          </li>
        )}
      />

      <Stack direction="row" gap={2}>
        <CustomButton content="Kế tiếp" onClick={onNextRow} />
        <CustomButton
          content="Mapping"
          onClick={() =>
            onMapping({
              id: selectedSysCode.id,
              from_syscode_id: selectedSysCode.from_syscode_id,
              to_syscode_id: toSysCodeId
            })
          }
          disabled={!toSysCodeId}
        />
      </Stack>
    </Stack>
  );

  return (
    <Modal
      isVisible={open}
      isShowButtonClose
      renderHeader={() => (
        <Typography variant="h6">
          Hạng mục: {selectedSysCode?.from_syscode_name}
        </Typography>
      )}
      onClose={onClose}
      renderContent={renderMappingContent}
    />
  );
};

export default SysCodeMappings;
