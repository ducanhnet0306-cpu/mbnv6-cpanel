import styled from 'styled-components';

export const UploadWrapper = styled.div`
  width: 108px;
  height: 108px;
  border: solid 1px #ecedef;
  border-radius: 8px;
  padding: 8px;
  position: relative;

  &:hover {
    box-shadow: 0px 3px 10px 0px #0000001f;
  }
`;

export const UploadResult = styled.div`
  width: 100%;
  height: 100%;

  img {
    max-width: 100%;
    max-height: 100%;
  }

  .close-button {
    position: absolute;
    top: 2px;
    right: 2px;
  }
`;

export const Uploader = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
`;
