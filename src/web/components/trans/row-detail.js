import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow
} from '@mui/material';
import React from 'react';

const RowDetailTrans = ({ items, isBody }) => {
  const RenderContent = ({ title, content }) => {
    return (
      <>
        <TableRow>
          <TableCell>{title}</TableCell>
          <TableCell>{content}</TableCell>
        </TableRow>
      </>
    );
  };

  return (
    <>
      {isBody ? (
        <Table>
          <TableBody>
            {items?.map((item, index) => (
              <RenderContent
                key={index}
                title={item.title}
                content={item.content}
              />
            ))}
          </TableBody>
        </Table>
      ) : (
        <TableContainer component={Paper}>
          <TableContainer>
            <TableBody>
              {items?.map((item, index) => (
                <RenderContent
                  key={index}
                  title={item.title}
                  content={item.content}
                />
              ))}
            </TableBody>
          </TableContainer>
        </TableContainer>
      )}
    </>
  );
};

export default RowDetailTrans;
