import React, { useEffect, useState } from 'react';
import {
  Collapse,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { defaultDateFormat, formatDateTime, timeDateFormat } from 'utils';
import {
  leadsAction,
  statStaffsAction,
  statTypeAction,
  userCpanelAction,
  userTaskAction
} from 'redux/actions';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DateRangeIcon from '@mui/icons-material/DateRange';
import styled from 'styled-components';
import { startDay, endDay } from 'components/common/date-filter/date';
import VerifiedIcon from '@mui/icons-material/Verified';
import WorkIcon from '@mui/icons-material/Work';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

const AccountWarm = 13;
const AccountT1 = 36;
const MuabanSite = 1;

const ListTitle = styled(ListItemButton)`
  padding-top: 0;
  padding-bottom: 0;
  background: #f4f3f6;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
`;

const FontStyle = styled(Typography)`
  font-size: 1rem;
  font-weight: 600;
`;

let statusLeadDefault = [
  { status_id: 151, status_name: 'Mới', quantity: 0 },
  { status_id: 152, status_name: 'Đang liên hệ', quantity: 0 },
  { status_id: 154, status_name: 'Mua ngay', quantity: 0 },
  { status_id: 155, status_name: 'Mua sau', quantity: 0 },
  { status_id: 159, status_name: 'Thất bại', quantity: 0 },
  { status_id: 153, status_name: 'Được chuyển đổi', quantity: 0 }
];

const Dashboard = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const { self } = useSelector(state => state.user);
  const { statTypes } = useSelector(state => state.statType);
  const { statStaffs } = useSelector(state => state.statStaffs);
  const { getCpanel } = useSelector(state => state.userCpanel);
  const { statusStatistics } = useSelector(state => state.lead);
  const { taskQuantity } = useSelector(state => state.userTask);

  const { result } = getCpanel;
  const { resultsStatusStatistics, totalStatusStatistics } = statusStatistics;

  const [response, setResponse] = useState([]);

  /** Effects */
  useEffect(() => {
    fetchStatTypes();
    fetchUserInfoCpanel();
    fetchStatStaffs();
    fetchTaskQuantity();
  }, []);

  useEffect(() => {
    if (result) {
      if (result.is_sales_lead == true) {
        fetchStatusStatistics();
      }
    }
  }, [result]);

  useEffect(() => {
    if (resultsStatusStatistics) {
      const res = statusLeadDefault.map(
        obj =>
          resultsStatusStatistics.find(o => o.status_id === obj.status_id) ||
          obj
      );

      setResponse(res);
    }
  }, [resultsStatusStatistics]);

  /** Functions */
  const fetchStatTypes = () => {
    dispatch(statTypeAction.getStatTypes.request());
  };

  const fetchStatStaffs = () => {
    dispatch(statStaffsAction.getStatStaffs.request());
  };

  const fetchUserInfoCpanel = () => {
    dispatch(userCpanelAction.getCpanel.request({ user_id: self.id }));
  };

  const fetchStatusStatistics = () => {
    dispatch(leadsAction.getStatusStatistics.request());
  };

  const fetchTaskQuantity = () => {
    dispatch(userTaskAction.getTaskQuantity.request());
  };

  const getStatTypesNameById = id => {
    return <>{statTypes.find(item => item.id == id)?.name}</>;
  };

  const handleClick = (type, statusId) => {
    if (type == 'warm-up') {
      router.push({
        pathname: '/users',
        hash: stringify({ warm_up: true })
      });
    } else if (type == 'service-offer') {
      router.push({
        pathname: '/users',
        hash: stringify({ service_offer: true })
      });
    } else if (type == 'sales-lead') {
      router.push({
        pathname: '/leads',
        hash: stringify({ sales_lead: true })
      });
    } else if (type == 'status') {
      router.push({
        pathname: '/leads',
        hash: stringify({ status: true, statusId: statusId })
      });
    } else if (type == 'task-quantity') {
      router.push({
        pathname: '/user-task',
        hash: stringify({
          site_id: MuabanSite,
          manage_id: result.user_id,
          full_name: result.full_name,
          phone: result.phone
        })
      });
    }
  };

  return (
    <Stack spacing={2} direction="row" height={'auto'}>
      {/** Information */}
      <Stack width="30%">
        <Stack sx={{ background: 'white', borderRadius: '10px', boxShadow: 3 }}>
          <List disablePadding>
            <ListTitle>
              <AccountCircleIcon sx={{ mr: 1 }} />

              <ListItemText
                primary="Thông tin nhân viên"
                primaryTypographyProps={{ fontWeight: 600, fontSize: '18px' }}
              />
            </ListTitle>

            <Stack direction="row" ml={4} mr={2} justifyContent="space-between">
              <Stack>
                <Typography variant="subtitle1">
                  Tên: {result?.full_name}
                </Typography>
                <Typography variant="subtitle1">Mã: {result?.code} </Typography>
              </Stack>

              <Stack>
                <Typography variant="subtitle1">
                  Số điện thoại: {result?.phone}
                </Typography>
                <Typography variant="subtitle1">
                  Ngày vào làm:{' '}
                  {formatDateTime(result?.created, defaultDateFormat)}
                </Typography>
              </Stack>
            </Stack>
          </List>
        </Stack>

        {statStaffs.length > 0 && (
          <Stack
            mt={2}
            sx={{ background: 'white', borderRadius: '10px', boxShadow: 3 }}
          >
            <List disablePadding>
              <ListTitle>
                <DateRangeIcon sx={{ mr: 1 }} />

                <ListItemText
                  primary="Công việc"
                  primaryTypographyProps={{ fontWeight: 600, fontSize: '18px' }}
                />
              </ListTitle>

              <Collapse in={true} unmountOnExit>
                {statStaffs &&
                  statStaffs.map(item => {
                    return (
                      <List disablePadding>
                        <Stack
                          direction="row"
                          pl={4}
                          spacing={2}
                          alignItems="center"
                        >
                          <FontStyle>
                            {item.stat_type_id === AccountWarm
                              ? getStatTypesNameById(AccountWarm)
                              : item.stat_type_id === AccountT1
                              ? getStatTypesNameById(AccountT1)
                              : ''}
                          </FontStyle>

                          {item.stat_type_id == AccountWarm ? (
                            <IconButton onClick={() => handleClick('warm-up')}>
                              <ArrowForwardIosIcon />
                            </IconButton>
                          ) : item.stat_type_id == AccountT1 ? (
                            <IconButton
                              onClick={() => handleClick('service-offer')}
                            >
                              <ArrowForwardIosIcon />
                            </IconButton>
                          ) : (
                            ''
                          )}
                        </Stack>

                        <Stack ml={6}>
                          <Typography variant="subtitle1">
                            Từ {formatDateTime(startDay, timeDateFormat)} đến{' '}
                            {formatDateTime(endDay, timeDateFormat)}
                          </Typography>

                          <Typography variant="subtitle1">
                            Số lượng: {item.quantity_display}
                          </Typography>
                        </Stack>
                      </List>
                    );
                  })}
              </Collapse>
            </List>
          </Stack>
        )}

        {result && result.is_sales_lead && (
          <Stack
            mt={2}
            sx={{ background: 'white', borderRadius: '10px', boxShadow: 3 }}
          >
            <List disablePadding>
              <ListTitle>
                <VerifiedIcon sx={{ mr: 1 }} />

                <ListItemText
                  primary="Trạng thái Lead"
                  primaryTypographyProps={{
                    fontWeight: 600,
                    fontSize: '18px'
                  }}
                />

                <IconButton onClick={() => handleClick('sales-lead')}>
                  <ArrowForwardIosIcon />
                </IconButton>
              </ListTitle>

              <Stack ml={4}>
                <Stack direction="row" flexWrap="wrap">
                  {response &&
                    response.map(item => {
                      return (
                        <Stack direction="row" alignItems="center">
                          <Typography variant="subtitle1" key={item.status_id}>
                            {item.status_name}: {item.quantity}
                          </Typography>
                          <IconButton
                            onClick={() =>
                              handleClick('status', item.status_id)
                            }
                            sx={{ mr: 1 }}
                          >
                            <ArrowForwardIosIcon fontSize="medium" />
                          </IconButton>
                        </Stack>
                      );
                    })}
                </Stack>

                {totalStatusStatistics && (
                  <Typography variant="subtitle1">
                    <span style={{ fontWeight: 'bold' }}>Tổng: </span>
                    {totalStatusStatistics}
                  </Typography>
                )}
              </Stack>
            </List>
          </Stack>
        )}

        {result &&
          result.is_sales_lead &&
          Object.entries(taskQuantity).length > 0 && (
            <Stack
              mt={2}
              sx={{ background: 'white', borderRadius: '10px', boxShadow: 3 }}
            >
              <List disablePadding>
                <ListTitle>
                  <WorkIcon sx={{ mr: 1 }} />

                  <ListItemText
                    primary="Công việc Leads"
                    primaryTypographyProps={{
                      fontWeight: 600,
                      fontSize: '18px'
                    }}
                  />

                  <IconButton onClick={() => handleClick('task-quantity')}>
                    <ArrowForwardIosIcon />
                  </IconButton>
                </ListTitle>

                <Collapse in={true} unmountOnExit>
                  {taskQuantity &&
                    Object.entries(taskQuantity).map(([key, value]) => {
                      return (
                        <List disablePadding>
                          <Stack>
                            <Stack
                              direction="row"
                              pl={4}
                              spacing={2}
                              alignItems="center"
                            >
                              <FontStyle>{key}</FontStyle>
                            </Stack>

                            <Stack ml={6}>
                              {value.map(itemQuantity => {
                                return (
                                  <>
                                    <Stack
                                      direction="row"
                                      justifyContent="space-between"
                                      p={1}
                                      pr={2}
                                    >
                                      <Typography variant="subtitle1">
                                        Ngày: {itemQuantity.date_display}
                                      </Typography>

                                      <Typography variant="subtitle1">
                                        Số lượng: {itemQuantity.quantity}
                                      </Typography>
                                    </Stack>
                                  </>
                                );
                              })}
                            </Stack>
                          </Stack>
                        </List>
                      );
                    })}
                </Collapse>
              </List>
            </Stack>
          )}
      </Stack>

      {/** Anything else */}
      <Stack width="70%"></Stack>
    </Stack>
  );
};

export default Dashboard;
