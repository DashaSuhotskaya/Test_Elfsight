import styled from 'styled-components';
import { Logo } from './Logo';
import { Filters } from './Filters';

export function Header() {
  return (
    <HeaderContainer>
      <Logo />
      <Filters />
    </HeaderContainer>
  );
}

const HeaderContainer = styled.header`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;

  @media (min-width: 1520px) {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
  }
`;
