import {
  renderCheckBox,
  renderImage,
  RenderPagination
} from './simple-table-design';
import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import styled from 'styled-components';
import { CellTypes, formatDateTime, formatOnlyNumber } from 'utils';
import { useMemo } from 'react';

const FontSize = styled.span`
  font-weight: bold;
  font-size: 1rem;
`;

const CardDesign = styled(Card)`
  margin-bottom: 10px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  position: relative;
  // flex-wrap: wrap;
`;

const CardContainer = styled.div`
  width: 100%;
  align-self: auto;
`;

const LayoutCardContent = styled(Typography)``;

const CardContentStyle = styled(CardContent)`
  padding: 10px !important;
`;

function RenderValue(columns, rows) {
  const totalRow = { id: '_total' };
  let hasTotalRow = false;
  columns.forEach(x => {
    if (x.hasTotal) {
      totalRow[x.id] = 0;
      hasTotalRow = true;
    } else {
      totalRow[x.id] = '';
    }
    if (x.labelTotal) {
      totalRow[x.id] = x.labelTotal;
    }
  });

  const renderValue = rows.map((row, index) => {
    return (
      <CardDesign key={row?.id !== undefined ? row.id : index}>
        {columns.map(column => {
          let value = row[column.id];
          if (column.hasTotal && index < rows.length) {
            totalRow[column.id] += value;
          }
          let align = column.align;

          if (index < rows.length || column.hasTotal) {
            if (column.render) {
              value = column.render(row, index);
            } else {
              const type = column.type;

              if (column.format) {
                value = column.format(value);
              }

              switch (type) {
                case CellTypes.Index:
                  value = index + 1;
                  break;

                case CellTypes.Checkbox:
                  value = renderCheckBox(value);
                  break;

                case CellTypes.DateTime:
                  value = formatDateTime(value);
                  break;

                case CellTypes.Image:
                  value = renderImage(value);
                  break;

                case CellTypes.Money: {
                  value = formatOnlyNumber(value);
                  align = align || 'right';
                  break;
                }

                case CellTypes.Date:
                  value = formatDateTime(value, defaultDateFormat);
                  break;

                case CellTypes.NumberArray: {
                  const arrayValue = value?.map(v => formatOnlyNumber(v)) || [];
                  value = `[${arrayValue.join(', ')}]`;
                  break;
                }
              }
            }
          }

          return (
            <CardContentStyle>
              <LayoutCardContent>
                {column?.label ? (
                  <Grid container spacing={{ xs: 1 }}>
                    <Grid xs={12} item>
                      <Stack direction="row" gap={1}>
                        {column.label}: <FontSize>{value}</FontSize>
                      </Stack>
                    </Grid>
                  </Grid>
                ) : (
                  <FontSize>{value}</FontSize>
                )}
              </LayoutCardContent>
            </CardContentStyle>
          );
        })}
      </CardDesign>
    );
  });

  return renderValue;
}

export default function RenderCardMobile({
  titles,
  values,
  onPageChange,
  page,
  count,
  total = 0,
  limit,
  hasNext,
  dynamicPage,
  loadMore = false,
  data = {}
}) {
  if (!values || values.length === 0) {
    return '';
  }

  const Pagination = useMemo(
    () =>
      RenderPagination(dynamicPage, {
        total,
        count,
        page,
        onPageChange,
        limit,
        hasNext
      }),
    [dynamicPage, count, page, onPageChange, limit, hasNext]
  );

  return (
    <>
      <CardContainer>{RenderValue(titles, values)}</CardContainer>

      {page >= 1 && !loadMore && Pagination ? (
        Pagination
      ) : (
        <div style={{ height: 8 }} />
      )}
      {loadMore && data?.meta?.has_more && (
        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          padding={2}
          sx={{ cursor: 'pointer' }}
        >
          <Typography onClick={onPageChange} variant="body1" color="primary">
            Xem thêm
          </Typography>
        </Stack>
      )}
    </>
  );
}

export { RenderCardMobile };
