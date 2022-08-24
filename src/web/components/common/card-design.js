import {
  renderCheckBox,
  renderImage,
  RenderPagination
} from './simple-table-design';
import { Card, CardContent, Typography } from '@mui/material';
import styled from 'styled-components';
import { CellTypes, formatDateTime, formatOnlyNumber } from 'utils';
import { useMemo } from 'react';

const FontSize = styled.span`
  font-weight: bold;
  font-size: 1rem;
`;

const CardDesign = styled(Card)`
  margin-bottom: 10px;
`;

const CardContainer = styled.div`
  width: 100%;
`;

const LayoutCardContent = styled(Typography)`
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  border: 1px solid #dfdfde;
  border-radius: 5px;
  margin-bottom: 5px;
  padding: 5px;
`;

function RenderTitle(columns) {
  return columns.map(column => (
    <Typography key={column.id} align={column.align}>
      <div style={{ color: column.color }}>{column.label}: </div>
    </Typography>
  ));
}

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
      <FontSize key={row?.id !== undefined ? row.id : index}>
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
              if (type === CellTypes.Index) {
                value = index + 1;
              } else if (type === CellTypes.Checkbox) {
                value = renderCheckBox(value);
              } else if (type === CellTypes.DateTime) {
                value = formatDateTime(value);
              } else if (type === CellTypes.Image) {
                value = renderImage(value);
              } else if (type === CellTypes.Money) {
                value = formatOnlyNumber(value);
                align = align || 'right';
              } else if (type === CellTypes.Date) {
                value = formatDateTime(value, dateOnlyFormat);
              }
            }
          }

          return <>{value}</>;
        })}
      </FontSize>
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
  dynamicPage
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
      <CardContainer>
        <CardDesign>
          <CardContent>
            <LayoutCardContent>
              {useMemo(() => RenderTitle(titles), [titles])}
              {RenderValue(titles, values)}
            </LayoutCardContent>
          </CardContent>
        </CardDesign>
      </CardContainer>
      {page >= 1 && Pagination ? Pagination : <div style={{ height: 8 }} />}
    </>
  );
}

export { RenderCardMobile };
