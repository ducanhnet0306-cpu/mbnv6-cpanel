import { Box, BreadCrumb, Page } from 'components/layout/common';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  dateOnlyFormat,
  dateStatisticFormat,
  formatDateTime,
  getKeyTypesAndLength
} from 'utils';
import {
  BackdropLoading,
  CollapseList,
  CustomButton,
  DateFilterForm,
  NVCSSelection,
  SimpleTable
} from 'components/common';
import { cdrStatisticsAction, cdrsAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import FilterButton from 'components/common/filter-button';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { Controller, useForm } from 'react-hook-form';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { useIsMobile } from 'hooks';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { downloadLink } from 'utils/download';
import { stringify } from 'query-string';
import { toast } from 'react-toastify';
import Head from 'next/head';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultLimit = 20;
const defaultSpacing = 2;
const defaultSize = 'small';
const defaultSxFilter = { width: 250, background: 'white' };

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const getLabelByKey = {
  status_: 'Status',
  app_: 'Application',
  direction_: 'Direction'
};

const getColorByKey = {
  status_: '#62a8dd',
  app_: '#62dddc',
  direction_: '#62dd98'
};

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};
const dateTypes = [
  { label: 'Time Start', value: 'time_started' },
  { label: 'Time Answer', value: 'time_answered' },
  { label: 'Time End', value: 'time_ended' }
];

const CdrStatistics = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const currentParamsRef = useRef({});

  const {
    listOfTypes: { directionTypes, appTypes, statusTypes }
  } = useSelector(state => state.cdrs);

  const { cdrStatisticsListing, loading, total, message, totalStatistics } =
    useSelector(state => state.cdrStatistics);

  const [arrayKeyTypes, setArrayKeyTypes] = useState();
  const [keyTypesAndLength, SetKeyTypesAndLength] = useState();
  const [openModalFilter, setOpenModalFilter] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  useEffect(() => {
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

  const defaultValues = {
    app_id: 0,
    date_type: dateTypes[0].value,
    direction_id: 0,
    end_date: formatDateTime(Date.now(), dateOnlyFormat),
    start_date: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
    status_id: 0,
    manage_data: { type: 0, ext_user_id: NaN, ext_group_id: NaN },
    offset: 0,
    limit: defaultLimit
  };

  const { control, reset, handleSubmit, watch, setValue, getValues } = useForm({
    mode: 'onBlur',
    defaultValues: defaultValues
  });

  useEffect(() => {
    dispatch(cdrsAction.getListOfTypes.request());
  }, []);

  useEffect(() => {
    return () => dispatch(cdrStatisticsAction.cleanMessage());
  }, []);

  useEffect(() => {
    const { type, content } = message;
    if (type) {
      toast(content, { type });
      dispatch(cdrStatisticsAction.cleanMessage());
    }
  }, [message]);

  useEffect(() => {
    if (cdrStatisticsListing.length > 0) {
      const getFirstItem = Object.keys(cdrStatisticsListing[0]);
      const result = getKeyTypesAndLength(getFirstItem);
      SetKeyTypesAndLength(result);
      setArrayKeyTypes(Object.keys(result));
    }
  }, [cdrStatisticsListing]);

  useEffect(() => {
    const dataFilter = JSON.parse(
      localStorage.getItem(FilterKeys.CdrStatistics)
    );
    const paramsDataFilter = {
      ...dataFilter,
      ext_user_id: dataFilter?.ext_user_id,
      ext_group_id: dataFilter?.ext_group_id
    };

    const data = getValues();
    const paramsData = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data?.manage_data?.manage_id,
      ext_group_id: data?.manage_data?.manage_group_id
    };

    if (dataFilter) {
      reset(dataFilter);
      setRangeDate({
        ...defaultRangeDate
      });

      fetchData(
        paramsDataFilter,
        paramsDataFilter.offset,
        paramsDataFilter.limit
      );
    } else {
      fetchData(paramsData, paramsData.offset, paramsData.limit);
    }
  }, []);

  const fetchData = (params, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);
    const builtParams = {
      ...params,
      offset: offset,
      limit: limit,
      manage_data: watch('manage_data'),
      ext_user_id: params.manage_data?.manage_id,
      ext_group_id: params.manage_data?.manage_group_id
    };

    dispatch(cdrStatisticsAction.getListCdrStatistics.request(builtParams));
    dispatch(cdrStatisticsAction.getTotalStatistics.request(builtParams));

    localStorage.setItem(FilterKeys.CdrStatistics, JSON.stringify(builtParams));
  };

  const groupDataByTypesForTable = startColumns => {
    const db = [];
    arrayKeyTypes?.forEach(x => {
      db.push({
        id: x,
        label: <Stack paddingLeft={6}>{getLabelByKey[x]}</Stack>,
        align: 'center',
        start: startColumns,
        end: startColumns + keyTypesAndLength[x].length - 1,
        color: getColorByKey[x]
      });
      startColumns += keyTypesAndLength[x].length;
    });
    return db;
  };

  const GROUPS = (() => {
    return groupDataByTypesForTable(4);
  })();

  const GROUPSTOTAL = (() => {
    return groupDataByTypesForTable(2);
  })();

  const RECORDCOLLUM = useMemo(() => {
    return [
      { id: 'index', label: '#', minWidth: 30 },
      { id: 'extension_display', label: 'Extension ', minWidth: 60 },
      { id: 'ext_user_name', label: 'Extension User Name', minWidth: 200 },
      ...(() => {
        const db = [];
        arrayKeyTypes?.forEach(x => {
          x === 'app_'
            ? appTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}`,
                  align: 'right',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : x === 'status_'
            ? statusTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}`,
                  align: 'right',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : x === 'direction_'
            ? directionTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}`,
                  align: 'right',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : '';
        });

        return db;
      })(),
      {
        id: 'duration',
        label: 'Duration (s)',
        minWidth: 120,
        align: 'right'
      }
    ];
  }, [cdrStatisticsListing, appTypes, directionTypes, statusTypes]);

  const RECORDCOLLUMOFTOTAL = useMemo(() => {
    return [
      { id: 'type', label: '#', minWidth: 100 },
      ...(() => {
        const db = [];
        arrayKeyTypes?.forEach(x => {
          x === 'app_'
            ? appTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}_total`,
                  align: 'right',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : x === 'status_'
            ? statusTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}_total`,
                  align: 'right',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : x === 'direction_'
            ? directionTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}_total`,
                  align: 'right',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : '';
        });
        return db;
      })(),
      {
        id: 'duration_total',
        label: 'Duration (s)',
        minWidth: 120,
        align: 'right'
      }
    ];
  }, [totalStatistics, appTypes, directionTypes, statusTypes]);

  const rows = useMemo(() => {
    if (totalStatistics == null) return [];
    const db = [{ type: 'Số lượng' }];
    db[0].duration_total = totalStatistics['duration_total'] || 0;
    arrayKeyTypes?.forEach(x => {
      x === 'app_'
        ? appTypes
            .slice(1)
            .forEach(
              i =>
                (db[0][`${x}${i.value}_total`] =
                  totalStatistics[x + i.value + '_total'] || 0)
            )
        : x === 'status_'
        ? statusTypes
            .slice(1)
            .forEach(
              i =>
                (db[0][`${x}${i.value}_total`] =
                  totalStatistics[x + i.value + '_total'] || 0)
            )
        : x === 'direction_'
        ? directionTypes
            .slice(1)
            .forEach(
              i =>
                (db[0][`${x}${i.value}_total`] =
                  totalStatistics[x + i.value + '_total'] || 0)
            )
        : '';
    });
    return db;
  }, [totalStatistics, GROUPSTOTAL, arrayKeyTypes]);

  const handleOpenModal = () => {
    setOpenModalFilter(true);
  };
  const handleCloseModal = () => {
    setOpenModalFilter(false);
  };

  const handleFilterModal = useDefault => {
    const data = getValues();

    if (useDefault) {
      setRangeDate(defaultRangeDate);
      reset({
        ...defaultValues,
        manage_data: watch('manage_data'),
        start_date: defaultRangeDate.beginDate,
        end_date: defaultRangeDate.endDate
      });
    }
    if (!useDefault) {
      fetchData(data, 0, defaultLimit);
      setOpenModalFilter(false);
    }
  };

  const onSubmit = data => {
    fetchData(data, 0, defaultLimit);
  };

  const onPageChange = () => {
    const data = getValues();
    const params = {
      ...data,
      ext_user_id: data.manage_data?.manage_id,
      ext_group_id: data.manage_data?.manage_group_id
    };
    return v => fetchData(params, (v - 1) * defaultLimit, defaultLimit);
  };

  const handleDownload = () => {
    var data = getValues();
    const start_date = formatDateTime(data.start_date, dateStatisticFormat);
    const end_date = formatDateTime(data.end_date, dateStatisticFormat);

    const params = {
      ...data,
      manage_data: watch('manage_data'),
      ext_user_id: data.manage_data?.ext_user_id,
      ext_group_id: data.manage_data?.ext_group_id
    };

    currentParamsRef.current = params;

    downloadLink(
      IDENTITY_API_URL +
        'exports/cdrs-listing-statistics?' +
        stringify(currentParamsRef.current),
      'Thống kê lịch sử cuộc gọi [từ ' +
        start_date +
        ' đến ' +
        end_date +
        '].xlsx'
    );
  };

  const renderTotalListData = useMemo(() => {
    return (
      <>
        {cdrStatisticsListing.length > 0 && (
          <Box fullWidth>
            <CollapseList title="Tổng">
              <SimpleTable
                groups={GROUPSTOTAL}
                columns={RECORDCOLLUMOFTOTAL}
                rows={rows}
              />
            </CollapseList>
          </Box>
        )}
      </>
    );
  }, [cdrStatisticsListing, RECORDCOLLUMOFTOTAL, rows]);

  const renderTypesFilter = () => {
    return (
      <>
        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="direction_label">Direction</InputLabel>
          <Controller
            name="direction_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="direction_label" label="Direction">
                {directionTypes?.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>

        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="app_label">Application</InputLabel>
          <Controller
            name="app_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="app_label" label="Application">
                {appTypes?.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>

        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="status_label">Status</InputLabel>
          <Controller
            name="status_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="status_label" label="Status">
                {statusTypes?.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </>
    );
  };

  const renderContent = () => {
    return (
      <Stack
        direction="column"
        spacing={{ xs: 1, sm: 2, md: 2 }}
        alignItems="center"
        mt={1}
      >
        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="date_type_label">Loại thời gian</InputLabel>
          <Controller
            name="date_type"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="date_type_label"
                label="Loại thời gian"
              >
                {dateTypes.map(item => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
        <FormControl>
          <DateFilterForm
            width={!isMobile ? defaultSxFilterInput.width : defaultSx.width}
            spacing={{ xs: 1, sm: 2, md: 2 }}
            direction={'column'}
            size={defaultSize}
            value={rangeDate}
            onChange={setRangeDate}
          />
        </FormControl>
        {renderTypesFilter()}
      </Stack>
    );
  };

  const renderFilterItem = () => {
    return (
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack mb={1}>
          <Dialog
            fullWidth={isMobile ? false : true}
            fullScreen={isMobile ? true : false}
            scroll="body"
            open={openModalFilter}
            onClose={handleCloseModal}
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
                      onClick={() => handleCloseModal()}
                      sx={{ cursor: 'pointer' }}
                    />
                  ) : (
                    <div></div>
                  )}
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{ padding: '6px 8px' }}
                  >
                    Bộ lọc
                  </Typography>

                  <Typography
                    component="span"
                    variant="subtitle1"
                    onClick={() => handleFilterModal(true)}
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

              <DialogContent>{renderContent()}</DialogContent>

              <DialogActions sx={{ justifyContent: 'center' }}>
                <CustomButton
                  content="Áp dụng"
                  width={
                    !isMobile ? defaultSxFilterInput.width : defaultSx.width
                  }
                  onClick={() => handleFilterModal(false)}
                  sx={{ borderRadius: '24px' }}
                />
              </DialogActions>
            </Stack>
          </Dialog>

          <Stack
            direction={!isMobile ? 'row' : 'column'}
            spacing={2}
            alignItems={'center'}
          >
            {!isMobile && <FilterButton onClick={() => handleOpenModal()} />}
            <NVCSSelection
              value={watch('manage_data')}
              onChange={v => setValue('manage_data', v)}
              size={defaultSize}
              direction={!isMobile ? 'row' : 'column'}
              managerSx={!isMobile ? defaultSxFilter : defaultSx}
              managerTypeSx={!isMobile ? defaultSxFilter : defaultSx}
              managerGroupSx={!isMobile ? defaultSxFilter : defaultSx}
              spacing={defaultSpacing}
            />

            <Stack direction={!isMobile ? 'row' : 'column'} spacing={2}>
              <Stack direction="row" spacing={{ xs: 1, sm: 2, md: 2 }}>
                {isMobile && <FilterButton onClick={() => handleOpenModal()} />}

                <CustomButton
                  type="submit"
                  content="Tìm kiếm"
                  theme="buttonSearchSm"
                  showOnlyStartIcon={isMobile}
                />
                <CustomButton
                  width={70}
                  onClick={handleDownload}
                  // disabled={cdrStatisticsListing.length <= 0}
                  content={<FileDownloadIcon />}
                />
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </form>
    );
  };

  return (
    <>
      <Head>
        <title>Thống kê cuộc gọi</title>
      </Head>
      <Page
        BreadcrumbRender={
          <BreadCrumb options={[{ label: 'Thống kê cuộc gọi' }]} />
        }
      >
        <BackdropLoading loading={loading} />
        {renderFilterItem()}
        {renderTotalListData}
        <Box
          fullWidth
          isPadding={false}
          style={{ marginBottom: -14, overflow: 'visible' }}
        >
          <SimpleTable
            groups={GROUPS}
            columns={RECORDCOLLUM}
            rows={cdrStatisticsListing}
            count={Math.ceil(total / defaultLimit)}
            page={1 + Math.floor(watch('offset') / defaultLimit)}
            onPageChange={onPageChange()}
            total={total}
          />
        </Box>
      </Page>
    </>
  );
};

export default CdrStatistics;
