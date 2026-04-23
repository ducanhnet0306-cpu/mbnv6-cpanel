import React, { useEffect, useRef, useState } from 'react';
import { Text } from 'components/layout/common';
import { Button, Stack } from '@mui/material';
import KeyboardDoubleArrowDownIcon from '@mui/icons-material/KeyboardDoubleArrowDown';
import KeyboardDoubleArrowUpIcon from '@mui/icons-material/KeyboardDoubleArrowUp';

export function Truncate({ line, data, hideExpand = false }) {
  const contentRef = useRef();

  const [isShow, setIsShow] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  const handleShow = () => {
    setIsShow(!isShow);
  };

  const handleCheckTextClamped = e => {};

  useEffect(() => {
    const isCheck =
      contentRef.current.scrollHeight > contentRef.current.clientHeight;

    setIsClamped(isCheck);
  }, []);

  return (
    <>
      {isShow ? (
        <>{data}</>
      ) : (
        <Text
          $line={line}
          ref={contentRef}
          onClick={e => handleCheckTextClamped(e)}
        >
          {data}
        </Text>
      )}

      <Stack alignItems="center" justifyContent="center">
        {!hideExpand && (
          <Button color="primary" type="submit" onClick={handleShow}>
            {isClamped &&
              (isShow ? (
                <KeyboardDoubleArrowUpIcon fontSize="large" />
              ) : (
                <KeyboardDoubleArrowDownIcon fontSize="large" />
              ))}
          </Button>
        )}
      </Stack>
    </>
  );
}
