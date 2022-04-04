import React from 'react';
import { Text } from 'components/layout/common';
export function Truncate({ line, children }) {
  return (
    <>
      <Text $line={line}>{children}</Text>
    </>
  );
}
