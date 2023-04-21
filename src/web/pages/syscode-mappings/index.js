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
import { syscodeAction } from 'redux/actions';
import * as yup from 'yup';
import { FilterKeys, MSG_TYPES, MappingStatus, SiteIds, websites } from 'utils';
import { Stack, Typography } from '@mui/material';
import { useIsMobile } from 'hooks';
import { toast } from 'react-toastify';
import { stringify } from 'query-string';
import { useRouter } from 'next/router';

const pageTitle = 'SysCode mapping';

const defaultSize = 'small';
const defaultSx = { width: 250, background: 'white' };
const defaultLimit = 50;

const MappingStatusData = [
  { id: MappingStatus.All, name: 'Tất cả' },
  { id: MappingStatus.Mapped, name: 'Đã mapping' },
  { id: MappingStatus.NotMapped, name: 'Chưa mapping' }
];

const defaultValues = {
  from_site_id: 0,
  to_site_id: SiteIds.Muaban,
  from_systable_id: 0,
  to_systable_id: 0,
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
  } = useSelector(state => state.syscode);

  const [fromSysTable, setFromSysTable] = useState(null);
  // Mặc định site đích là Muaban.
  const [toSite] = useState(() =>
    websites.find(s => s.value === SiteIds.Muaban)
  );
  const [openMappingModal, setOpenMappingModal] = useState(false);
  const [fromSysCode, setFromSysCode] = useState(null);

  const { reset, handleSubmit, watch, setValue, getValues } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
    mode: 'onBlur'
  });

  const { from_systable_id } = watch();

  useEffect(() => {
    return () => dispatch(syscodeAction.resetState());
  }, []);

  useEffect(() => {
    const searchHistory = JSON.parse(
      localStorage.getItem(FilterKeys.SysCodeMapping)
    );
    if (searchHistory) {
      const values = { ...defaultValues, ...searchHistory };
      reset(values);
      getDataTable(values);
    }
  }, []);

  useEffect(() => {
    if (fromSites.length === 0) {
      dispatch(syscodeAction.getSites.request());
    }
  }, []);

  useEffect(() => {
    const from_site_id = watch('from_site_id');
    if (from_site_id > 0) {
      dispatch(syscodeAction.getSysTables.request({ site_id: from_site_id }));
    }
  }, [watch('from_site_id')]);

  useEffect(() => {
    const { type, content } = message;
    if (content) {
      toast(content, { type });
    }
  }, [message]);

  useEffect(() => {
    // Reload lại danh sách + đang mở modal -> Vừa click mapping xong.
    // Tiến hành lấy dòng kế tiếp dựa vào id của dòng hiện tại đang lưu.
    // Nếu k có trong danh sách thì lấy từ dòng đầu tiên.
    if (sysCodeMappings.length > 0 && openMappingModal) {
      const currentSysCode = sysCodeMappings.find(
        s => s.from_syscode_id === fromSysCode.from_syscode_id
      );
      const nextIndex = currentSysCode
        ? sysCodeMappings.indexOf(currentSysCode) + 1
        : 0;
      goToRow(nextIndex);
    }
  }, [sysCodeMappings]);

  useEffect(() => {
    const { type, content } = mappingSysCode.message;
    if (content) {
      toast(content, { type });
    }

    if (type === MSG_TYPES.SUCCESS) {
      const data = getValues();
      getDataTable(data);
    }
  }, [mappingSysCode]);

  useEffect(() => {
    const sysTable = fromSysTables.find(t => t.id === from_systable_id);
    setFromSysTable(sysTable);
  }, [from_systable_id, fromSysTables]);

  const getToSysTableId = from_systable_id =>
    fromSysTables.find(s => s.id === from_systable_id)?.to_systable_id;

  const onSubmit = data => {
    // Chỉ set giá trị to_systable_id khi submit do giá trị này cần lấy để hiển thị syscodes to mapping.
    // Nếu dùng onChange hoặc useEffect dựa vào from_systable_id sẽ lấy sai syscodes to mapping
    // do có thể user submit sau đó onChange from_systable_id.
    const to_systable_id = getToSysTableId(data.from_systable_id);
    setValue('to_systable_id', to_systable_id);

    const offset = 0;
    setValue('offset', offset);
    getDataTable({ ...data, to_systable_id, offset });
  };

  const getDataTable = data => {
    router.push('#' + stringify(data));
    localStorage.setItem(FilterKeys.SysCodeMapping, JSON.stringify(data));
    dispatch(syscodeAction.getSysCodeMappings.request(data));
  };

  const onPageChange = page => {
    const data = getValues();
    const offset = (page - 1) * defaultLimit;
    setValue('offset', offset);
    getDataTable({ ...data, offset });
  };

  const onClickMapping = row => {
    const to_systable_id = getValues('to_systable_id');
    setOpenMappingModal(true);
    setFromSysCode(row);
    getSysCodesToMapping(to_systable_id);
  };

  const getSysCodesToMapping = toSysTableId => {
    dispatch(
      syscodeAction.getSysCodesToMapping.request({
        to_systable_id: toSysTableId
      })
    );
  };

  const onNextRow = () => {
    const currentIndex = sysCodeMappings.indexOf(fromSysCode);
    goToRow(currentIndex + 1);
  };

  const goToRow = nextIndex => {
    if (sysCodeMappings.length > 0) {
      if (nextIndex < sysCodeMappings.length) {
        const nextRow = sysCodeMappings[nextIndex];
        setFromSysCode(nextRow);
      } else {
        toast.info('Đã duyệt đến cuối trang');
        onCloseMappingModal();
      }
    } else {
      onCloseMappingModal();
    }
  };

  const onCloseMappingModal = () => {
    setOpenMappingModal(false);
    setFromSysCode(null);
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
        <title>{pageTitle}</title>
      </Head>

      <BackdropLoading loading={loading} />

      <Page BreadcrumbRender={<BreadCrumb options={[{ label: pageTitle }]} />}>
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
              Mapping đến bảng {fromSysTable.to_systable_name} của site{' '}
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
          selectedSysCode={fromSysCode}
          onClose={onCloseMappingModal}
          onNextRow={onNextRow}
        />
      </Page>
    </>
  );
};

const MappingModal = ({ open, selectedSysCode, onClose, onNextRow }) => {
  const dispatch = useDispatch();

  const { sysCodeToMappings } = useSelector(state => state.syscode);

  const [toSysCodeId, setToSysCodeId] = useState(0);

  useEffect(() => {
    const toSysCode = sysCodeToMappings.find(
      sc => sc.id === selectedSysCode?.to_syscode_id
    );
    setToSysCodeId(toSysCode?.id || 0);
  }, [selectedSysCode, sysCodeToMappings]);

  const onMapping = data => {
    dispatch(syscodeAction.mappingSysCode.request(data));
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
