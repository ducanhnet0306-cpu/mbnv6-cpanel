import React, { useCallback, useEffect, useState } from 'react';
import {
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { SiteIds, defaultDateFormat, formatDateTime } from 'utils';
import {
  leadsAction,
  statTypeAction,
  userCpanelAction,
  statStaffsAction
} from 'redux/actions';
import { useRouter } from 'next/router';
import { stringify } from 'query-string';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import styled from 'styled-components';
import VerifiedIcon from '@mui/icons-material/Verified';
import WorkIcon from '@mui/icons-material/Work';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { useIsMobile } from 'hooks';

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

const TableCellStyle = styled(TableCell)`
  font-weight: 600;
  text-align: center;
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
  const isMobile = useIsMobile();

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
  }, []);

  useEffect(() => {
    if (result) {
      if (result.is_sales_lead == true) {
        fetchStatusStatistics();
        fetchStatStaffs('is-lead');
      } else if (result.is_sales_account == true) {
        fetchStatStaffs('is-account');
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

  const fetchStatStaffs = useCallback(type => {
    if (type == 'is-lead') {
      dispatch(statStaffsAction.getStatStaffs.request({ is_lead: true }));
    } else if (type == 'is-account') {
      dispatch(statStaffsAction.getStatStaffs.request({ is_account: true }));
    }
  }, []);

  const fetchUserInfoCpanel = () => {
    dispatch(userCpanelAction.getCpanel.request({ user_id: self.id }));
  };

  const fetchStatusStatistics = useCallback(() => {
    dispatch(leadsAction.getStatusStatistics.request());
  }, []);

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
          site_id: SiteIds.Muaban,
          manage_id: result.user_id,
          full_name: result.full_name,
          phone: result.phone
        })
      });
    }
  };

  const TableDesign = ({ title, data }) => {
    return (
      <>
        <Stack
          direction="row"
          pl={4}
          pt={1}
          spacing={2}
          alignItems="center"
          key={title}
        >
          <FontStyle>{title}</FontStyle>

          {data[0].stat_type_id == AccountWarm ? (
            <IconButton onClick={() => handleClick('warm-up')}>
              <ArrowForwardIosIcon />
            </IconButton>
          ) : data[0].stat_type_id == AccountT1 ? (
            <IconButton onClick={() => handleClick('service-offer')}>
              <ArrowForwardIosIcon />
            </IconButton>
          ) : (
            ''
          )}
        </Stack>

        <Stack ml={6} mr={2} pb={1}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableCellStyle>Ngày</TableCellStyle>
                {result?.is_sales_lead ? (
                  <TableCellStyle>Số tài khoản đã làm</TableCellStyle>
                ) : result?.is_sales_account ? (
                  <>
                    <TableCellStyle>Số tài khoản chưa làm</TableCellStyle>
                    <TableCellStyle>Tổng tài khoản chưa làm</TableCellStyle>
                  </>
                ) : (
                  ''
                )}
              </TableHead>

              {data.map(item => (
                <TableBody>
                  <TableCell align="center">{item.stat_time_display}</TableCell>
                  {result?.is_sales_lead ? (
                    <TableCell align="center">{item.quantity}</TableCell>
                  ) : result?.is_sales_account ? (
                    <>
                      <TableCell align="center">
                        {item.quantity_total > item.quantity
                          ? item.quantity_total - item.quantity
                          : 0}
                      </TableCell>
                      <TableCell align="center">
                        {item.quantity_total}
                      </TableCell>
                    </>
                  ) : (
                    ''
                  )}
                </TableBody>
              ))}
            </Table>
          </TableContainer>
        </Stack>
      </>
    );
  };

  return (
    <Stack spacing={2} direction={isMobile ? 'column' : 'row'} height={'auto'}>
      {/** Information */}
      <Stack width={!isMobile ? '35%' : '100%'}>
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

        {Object.entries(statStaffs).length > 0 && (
          <Stack
            mt={2}
            sx={{ background: 'white', borderRadius: '10px', boxShadow: 3 }}
          >
            <List disablePadding>
              <ListTitle>
                <WorkIcon sx={{ mr: 1 }} />

                <ListItemText
                  primary="Công việc đã làm trong 7 ngày"
                  primaryTypographyProps={{
                    fontWeight: 600,
                    fontSize: '18px'
                  }}
                />

                {result?.is_sales_lead && (
                  <IconButton onClick={() => handleClick('task-quantity')}>
                    <ArrowForwardIosIcon />
                  </IconButton>
                )}
              </ListTitle>
              {Object.entries(statStaffs).map(([key, value]) => {
                return <TableDesign title={key} data={value} />;
              })}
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
                  primary="Trạng thái Lead trong 30 ngày"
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
                    response.map((item, index) => {
                      return (
                        <Stack direction="row" alignItems="center" key={index}>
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

                {totalStatusStatistics > 0 && (
                  <Typography variant="subtitle1">
                    <span style={{ fontWeight: 'bold' }}>Tổng: </span>
                    {totalStatusStatistics}
                  </Typography>
                )}
              </Stack>
            </List>
          </Stack>
        )}
      </Stack>

      {/** Anything else */}
      <Stack width={!isMobile ? '65%' : '100%'}></Stack>
    </Stack>
  );
};

export default Dashboard;
