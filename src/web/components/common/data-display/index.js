import styled from 'styled-components';

const LabelWrapper = styled.span`
  padding-right: 5px;
  color: rgba(0, 0, 0, 0.6);
`;

/** Hiển thị dữ liệu gồm `label` và `content`. */
export const DataDisplay = ({ label, content, appendColon }) => {
  return (
    <div>
      <LabelWrapper>
        {label}
        {appendColon && ':'}
      </LabelWrapper>

      {content}
    </div>
  );
};

DataDisplay.defaultProps = {
  appendColon: true
};
