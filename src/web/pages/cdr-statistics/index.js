import { Box, BreadCrumb, Page } from 'components/layout/common';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  DATE_RANGE_TYPES,
  FilterKeys,
  TypesCdrStatistics,
  dateOnlyFormat,
  dateStatisticFormat,
  formatDateTime
} from 'utils';
import {
  BackdropLoading,
  CdrRole,
  CollapseList,
  CustomButton,
  DateFilterForm,
  SimpleTable
} from 'components/common';
import { cdrStatisticsAction, cdrsAction } from 'redux/actions';
import { useDispatch, useSelector } from 'react-redux';
import FilterButton from 'components/common/filter-button';
import { thirtyDaysAgo } from 'components/common/date-filter/date';
import { Controller, useForm } from 'react-hook-form';
import {
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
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
import { parse, stringify } from 'query-string';
import { toast } from 'react-toastify';
import Head from 'next/head';
import { useRouter } from 'next/router';

const defaultSx = { width: 300, background: 'white' };
const defaultSxFilterInput = { width: 550 };
const defaultLimit = 20;
const defaultSpacing = 2;
const defaultSize = 'small';
const defaultSxFilter = { width: 250, background: 'white' };
const statusColor = '#023e8a';
const applicationColor = '#40916c';
const directionColor = '#07beb8';

const IDENTITY_API_URL = process.env.MBNV6_API_URL + '/identity/v1/';

const getLabelByKey = {
  direction_: 'Loại cuộc gọi',
  app_: 'Ứng dụng',
  status_: 'Trạng thái cuộc gọi'
};

const getColorByKey = {
  direction_: directionColor,
  app_: applicationColor,
  status_: statusColor
};

const defaultRangeDate = {
  error: false,
  keyDate: DATE_RANGE_TYPES.THIRTY_DAYS,
  beginDate: formatDateTime(thirtyDaysAgo, dateOnlyFormat),
  endDate: formatDateTime(new Date(), dateOnlyFormat)
};

const dateTypes = [
  { label: 'Thời gian gọi', value: 'time_started' },
  { label: 'Thời gian trả lời', value: 'time_answered' },
  { label: 'Thời gian kết thúc', value: 'time_ended' }
];

const arrayKeyTypes = [
  TypesCdrStatistics.Status,
  TypesCdrStatistics.Direction,
  TypesCdrStatistics.App
];

const CdrStatistics = () => {
  const isMobile = useIsMobile();
  const dispatch = useDispatch();
  const router = useRouter();
  const currentParamsRef = useRef({});

  const {
    listOfTypes: { directionTypes, appTypes, statusTypes }
  } = useSelector(state => state.cdrs);

  const { cdrStatisticsListing, loading, total, message, totalStatistics } =
    useSelector(state => state.cdrStatistics);

  const [openModalFilter, setOpenModalFilter] = useState(false);
  const [rangeDate, setRangeDate] = useState(defaultRangeDate);

  const [checkedTypes, setCheckedTypes] = useState({
    direction_: true,
    app_: false,
    status_: false
  });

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
    if (rangeDate) {
      setValue('start_date', rangeDate.beginDate);
      setValue('end_date', rangeDate.endDate);
    }
  }, [rangeDate]);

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
    fetchDataFromLocationHash();
  }, []);

  const fetchData = (params, offset, limit) => {
    if (offset <= 0 || undefined) offset = 0;
    setValue('offset', offset);
    const builtParams = {
      ...params,
      offset: offset,
      limit: limit,
      manage_data: watch('manage_data'),
      ext_user_id: params.manage_data?.ext_user_id,
      ext_group_id: params.manage_data?.ext_group_id
    };

    dispatch(cdrStatisticsAction.getListCdrStatistics.request(builtParams));
    dispatch(cdrStatisticsAction.getTotalStatistics.request(builtParams));
    pushToUrl(builtParams);
  };

  const pushToUrl = params => {
    router.push(
      {
        pathname: '/cdr-statistics',
        hash: stringify(params)
      },
      null,
      {
        shallow: true
      }
    );
  };

  const fetchDataFromLocationHash = () => {
    const dataLocationHash = parse(location.hash, { parseNumbers: true });
    const data = getValues();
    console.log('data: ', data);

    if (Object.entries(dataLocationHash).length > 0) {
      const params = {
        ...dataLocationHash,
        manage_data: {
          type: dataLocationHash?.manage_type,
          ext_user_id: dataLocationHash?.manage_id,
          ext_group_id: dataLocationHash?.manage_group_id
        }
      };
      setRangeDate({
        ...defaultRangeDate,
        beginDate: dataLocationHash.start_date,
        endDate: dataLocationHash.end_date,
        keyDate: dataLocationHash.key_date
      });
      reset({ ...data, ...params });
      fetchData({ ...data, ...params }, 0, defaultLimit);
    } else {
      fetchData(data, 0, defaultLimit);
    }
  };

  const handleSelectedCheckbox = event => {
    if (
      (event.target.checked === false &&
        checkedTypes.app_ &&
        !checkedTypes.direction_ &&
        !checkedTypes.status_) ||
      (event.target.checked === false &&
        !checkedTypes.app_ &&
        checkedTypes.direction_ &&
        !checkedTypes.status_) ||
      (event.target.checked === false &&
        !checkedTypes.app_ &&
        !checkedTypes.direction_ &&
        checkedTypes.status_)
    ) {
      return;
    } else {
      setCheckedTypes({
        ...checkedTypes,
        [event.target.name]: event.target.checked
      });
    }
  };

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
      ext_user_id: data.manage_data?.ext_user_id,
      ext_group_id: data.manage_data?.ext_group_id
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

  const groupDataByTypesForTable = startColumns => {
    const lenghtDirectionTypes = directionTypes.slice(1).length;
    const lenghtAppTypes = appTypes.slice(1).length;
    const lenghtStatusTypes = statusTypes.slice(1).length;
    const db = [];
    if (checkedTypes.status_) {
      db.push({
        id: TypesCdrStatistics.Status,
        label: getLabelByKey[TypesCdrStatistics.Status],
        align: 'center',
        start: startColumns,
        end: startColumns + lenghtStatusTypes - 1,
        color: getColorByKey[TypesCdrStatistics.Status]
      });
      startColumns += lenghtStatusTypes;
    }

    if (checkedTypes.direction_) {
      db.push({
        id: TypesCdrStatistics.Direction,
        label: getLabelByKey[TypesCdrStatistics.Direction],
        align: 'center',
        start: startColumns,
        end: startColumns + lenghtDirectionTypes - 1,
        color: getColorByKey[TypesCdrStatistics.Direction]
      });
      startColumns += lenghtDirectionTypes;
    }
    if (checkedTypes.app_) {
      db.push({
        id: TypesCdrStatistics.App,
        label: getLabelByKey[TypesCdrStatistics.App],
        align: 'center',
        start: startColumns,
        end: startColumns + lenghtAppTypes - 1,
        color: getColorByKey[TypesCdrStatistics.App]
      });
      startColumns += lenghtAppTypes;
    }
    return db;
  };

  const GROUPS = useCallback(
    (() => {
      return groupDataByTypesForTable(5);
    })(),
    [arrayKeyTypes, checkedTypes]
  );

  const GROUPSTOTAL = useCallback(
    (() => {
      return groupDataByTypesForTable(4);
    })(),
    [arrayKeyTypes, checkedTypes]
  );

  const renderCollumListring = useMemo(() => {
    return (() => {
      const db = [];
      arrayKeyTypes?.forEach(x => {
        x === TypesCdrStatistics.Status && checkedTypes.status_
          ? statusTypes.slice(1).forEach(y => {
              db.push({
                id: `${x}${y.value}`,
                align: 'center',
                minWidth: 130,
                label: y.label,
                color: getColorByKey[x]
              });
            })
          : x === TypesCdrStatistics.App && checkedTypes.app_
          ? appTypes.slice(1).forEach(y => {
              db.push({
                id: `${x}${y.value}`,
                align: 'center',
                minWidth: 130,
                label: y.label,
                color: getColorByKey[x]
              });
            })
          : x === TypesCdrStatistics.Direction && checkedTypes.direction_
          ? directionTypes.slice(1).forEach(y => {
              db.push({
                id: `${x}${y.value}`,
                align: 'center',
                minWidth: 130,
                label: y.label,
                color: getColorByKey[x]
              });
            })
          : '';
      });
      return db;
    })();
  }, [checkedTypes, arrayKeyTypes, directionTypes, statusTypes, appTypes]);

  const RECORDCOLLUM = useMemo(() => {
    return [
      { id: 'extension_display', label: 'Line', minWidth: 60 },
      { id: 'ext_user_name', label: 'User Name', minWidth: 200 },
      { id: 'calls', label: 'Tổng cuộc gọi', minWidth: 120, align: 'center' },
      {
        id: 'bill_seconds',
        label: 'Thời gian thoại (s)',
        minWidth: 150,
        align: 'center'
      },
      ...renderCollumListring
    ];
  }, [renderCollumListring]);

  const RECORDCOLLUMOFTOTAL = useMemo(() => {
    return [
      { id: 'type', label: '#', minWidth: 50 },
      {
        id: 'calls_total',
        label: 'Tổng cuộc gọi',
        minWidth: 120,
        align: 'center'
      },
      {
        id: 'bill_seconds_total',
        label: 'Thời gian thoại (s)',
        minWidth: 150,
        align: 'center'
      },
      ...(() => {
        const db = [];
        arrayKeyTypes?.forEach(x => {
          x === TypesCdrStatistics.Direction && checkedTypes.direction_
            ? directionTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}_total`,
                  align: 'center',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : x === TypesCdrStatistics.App && checkedTypes.app_
            ? appTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}_total`,
                  align: 'center',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : x === TypesCdrStatistics.Status && checkedTypes.status_
            ? statusTypes.slice(1).forEach(y => {
                db.push({
                  id: `${x}${y.value}_total`,
                  align: 'center',
                  minWidth: 130,
                  label: y.label,
                  color: getColorByKey[x]
                });
              })
            : '';
        });
        return db;
      })()
    ];
  }, [
    totalStatistics,
    appTypes,
    directionTypes,
    statusTypes,
    checkedTypes,
    arrayKeyTypes
  ]);

  const rows = useMemo(() => {
    if (totalStatistics == null) return [];
    const db = [{ type: 'Số lượng' }];
    db[0].calls_total = totalStatistics['calls_total'] || 0;
    db[0].bill_seconds_total = totalStatistics['bill_seconds_total'] || 0;
    arrayKeyTypes?.forEach(x => {
      x === TypesCdrStatistics.Direction && checkedTypes.direction_
        ? directionTypes
            .slice(1)
            .forEach(
              i =>
                (db[0][`${x}${i.value}_total`] =
                  totalStatistics[x + i.value + '_total'] || 0)
            )
        : x === TypesCdrStatistics.App && checkedTypes.app_
        ? appTypes
            .slice(1)
            .forEach(
              i =>
                (db[0][`${x}${i.value}_total`] =
                  totalStatistics[x + i.value + '_total'] || 0)
            )
        : x === TypesCdrStatistics.Status && checkedTypes.status_
        ? statusTypes
            .slice(1)
            .forEach(
              i =>
                (db[0][`${x}${i.value}_total`] =
                  totalStatistics[x + i.value + '_total'] || 0)
            )
        : '';
    });
    return db;
  }, [
    totalStatistics,
    appTypes,
    directionTypes,
    statusTypes,
    checkedTypes,
    arrayKeyTypes
  ]);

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
  }, [
    totalStatistics,
    RECORDCOLLUMOFTOTAL,
    GROUPSTOTAL,
    rows,
    cdrStatisticsListing
  ]);

  const renderTypesFilter = () => {
    return (
      <>
        <FormControl
          sx={!isMobile ? defaultSxFilterInput : defaultSx}
          size={defaultSize}
        >
          <InputLabel id="direction_label">Loại cuộc gọi</InputLabel>
          <Controller
            name="direction_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="direction_label"
                label="Loại cuộc gọi"
              >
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
          <InputLabel id="app_label">Ứng dụng</InputLabel>
          <Controller
            name="app_id"
            control={control}
            render={({ field }) => (
              <Select {...field} labelId="app_label" label="Ứng dụng">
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
          <InputLabel id="status_label">Trạng thái cuộc gọi</InputLabel>
          <Controller
            name="status_id"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="status_label"
                label="Trạng thái cuộc gọi"
              >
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
            <CdrRole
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
                  disabled={cdrStatisticsListing.length <= 0}
                  content={<FileDownloadIcon />}
                />
              </Stack>
            </Stack>
          </Stack>
        </Stack>
      </form>
    );
  };

  const renderButtonSelectTypes = useMemo(() => {
    return (
      <>
        {cdrStatisticsListing.length > 0 && (
          <Stack
            direction="row"
            spacing={{ xs: 1, sm: 2, md: 2 }}
            justifyContent="end"
            padding={1}
          >
            <FormGroup style={{ display: 'flex', flexDirection: 'row' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    onChange={handleSelectedCheckbox}
                    name="status_"
                    checked={checkedTypes.status_}
                    sx={{
                      color: statusColor,
                      '&.Mui-checked': {
                        color: statusColor
                      }
                    }}
                  />
                }
                label="Trạng thái cuộc gọi"
              />

              <FormControlLabel
                control={
                  <Checkbox
                    onChange={handleSelectedCheckbox}
                    defaultChecked
                    name="direction_"
                    checked={checkedTypes.direction_}
                    sx={{
                      color: directionColor,
                      '&.Mui-checked': {
                        color: directionColor
                      }
                    }}
                  />
                }
                label="Loại cuộc gọi"
              />

              <FormControlLabel
                required
                control={
                  <Checkbox
                    onChange={handleSelectedCheckbox}
                    name="app_"
                    checked={checkedTypes.app_}
                    sx={{
                      color: applicationColor,
                      '&.Mui-checked': {
                        color: applicationColor
                      }
                    }}
                  />
                }
                label="Ứng dụng"
              />
            </FormGroup>
          </Stack>
        )}
      </>
    );
  }, [cdrStatisticsListing, checkedTypes]);

  const renderTableListTing = useMemo(() => {
    return (
      <>
        {cdrStatisticsListing.length > 0 && (
          <Box fullWidth>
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
        )}
      </>
    );
  }, [
    RECORDCOLLUM,
    cdrStatisticsListing,
    GROUPS,
    total,
    defaultLimit,
    watch('offset')
  ]);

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

        {renderButtonSelectTypes}

        {renderTotalListData}

        {renderTableListTing}
      </Page>
    </>
  );
};

export default CdrStatistics;
