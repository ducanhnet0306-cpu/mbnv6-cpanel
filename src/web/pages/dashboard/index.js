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
  userCpanelAction
} from 'redux/actions';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DateRangeIcon from '@mui/icons-material/DateRange';
import styled from 'styled-components';
import { startDay, endDay } from 'components/common/date-filter/date';

const AccountWarm = 13;
const AccountT1 = 36;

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

const Dashboard = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const { self } = useSelector(state => state.user);
  const { statTypes } = useSelector(state => state.statType);
  const { statStaffs } = useSelector(state => state.statStaffs);
  const { getCpanel } = useSelector(state => state.userCpanel);
  const { statusStatistics } = useSelector(state => state.lead);

  const { result } = getCpanel;
  const { resultsStatusStatistics, totalStatusStatistics } = statusStatistics;

  /** Effects */
  useEffect(() => {
    fetchStatTypes();
    fetchUserInfoCpanel();
    fetchStatStaffs();
  }, []);

  useEffect(() => {
    if (result) {
      if (result.is_sales_lead) {
        fetchStatusStatistics();
      }
    }
  }, [result]);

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

  const getStatTypesNameById = id => {
    return <>{statTypes.find(item => item.id == id)?.name}</>;
  };

  const handleClick = type => {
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

            <Stack direction="row" ml={4} spacing={8}>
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
                              <OpenInNewIcon />
                            </IconButton>
                          ) : item.stat_type_id == AccountT1 ? (
                            <IconButton
                              onClick={() => handleClick('service-offer')}
                            >
                              <OpenInNewIcon />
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
                <AccountCircleIcon sx={{ mr: 1 }} />

                <ListItemText
                  primary="Công việc Lead"
                  primaryTypographyProps={{ fontWeight: 600, fontSize: '18px' }}
                />
              </ListTitle>

              <Stack ml={4}>
                <Stack direction="row" spacing={2}>
                  {resultsStatusStatistics &&
                    resultsStatusStatistics.map(item => {
                      return (
                        <Typography variant="subtitle1" key={item.status_id}>
                          {item.status_name}: {item.quantity}
                        </Typography>
                      );
                    })}
                </Stack>

                {totalStatusStatistics && (
                  <Typography variant="subtitle1">
                    <span style={{ fontWeight: 'bold' }}>
                      Số lượng phân bổ:{' '}
                    </span>
                    {totalStatusStatistics}
                  </Typography>
                )}
              </Stack>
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
