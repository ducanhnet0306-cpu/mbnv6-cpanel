import React from 'react';
import { Text } from 'components/layout/common';
export default function Truncate({ line, children }) {
  return (
    <>
      <Text $line={line}>{children}</Text>
    </>
  );
}
