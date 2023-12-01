import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import React from 'react';
import styled from 'styled-components';

const TableRowContent = styled(TableRow)`
  width: 350px;
`;

const ContentTableCell = styled(TableCell)`
  min-width: 163px;
  position: relative;
`;

const Content = styled.div`
  max-width: 163px;
  inline-size: 163px;
  overflow-wrap: break-word;
`;

const RowDetailTrans = ({ items, isBody }) => {
  const RenderContent = ({ title, content }) => {
    return (
      <>
        <TableRowContent>
          <TableCell>{title}</TableCell>
          <TableCell>{content}</TableCell>
        </TableRowContent>
      </>
    );
  };

  const RenderHadText = ({ title, content }) => {
    return (
      <>
        <TableRowContent>
          <TableCell>{title}</TableCell>
          <ContentTableCell>
            <Content>{content}</Content>
          </ContentTableCell>
        </TableRowContent>
      </>
    );
  };

  return (
    <>
      {isBody ? (
        <Table>
          <TableBody>
            {items?.map((item, index) => {
              return (
                <>
                  {item?.bigText ? (
                    <RenderHadText
                      key={index}
                      title={item.title}
                      content={item.content}
                    />
                  ) : (
                    <RenderContent
                      key={index}
                      title={item.title}
                      content={item.content}
                    />
                  )}
                </>
              );
            })}
          </TableBody>
        </Table>
      ) : (
        <TableContainer component={Paper}>
          <TableContainer>
            <TableBody>
              {items?.map((item, index) => {
                return (
                  <>
                    {item?.bigText ? (
                      <RenderHadText
                        key={index}
                        title={item.title}
                        content={item.content}
                      />
                    ) : (
                      <RenderContent
                        key={index}
                        title={item.title}
                        content={item.content}
                      />
                    )}
                  </>
                );
              })}
            </TableBody>
          </TableContainer>
        </TableContainer>
      )}
    </>
  );
};

export default RowDetailTrans;
