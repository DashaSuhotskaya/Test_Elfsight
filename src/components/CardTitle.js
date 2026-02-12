import styled from 'styled-components';
import { ReactComponent as Male } from '../assets/genders/male.svg';
import { ReactComponent as Female } from '../assets/genders/female.svg';
import { ReactComponent as Genderless } from '../assets/genders/genderless.svg';

export function CardTitle({ name, gender, className }) {
  const normalizedGender = gender?.trim().toLowerCase();

  const Icon = (() => {
    if (normalizedGender === 'male') {
      return <Male width={20} height={20} fill="#33b3c8" title="Male" />;
    }

    if (normalizedGender === 'female') {
      return <Female width={24} height={24} fill="pink" title="Female" />;
    }

    if (normalizedGender === 'unknown' || normalizedGender === 'genderless') {
      return (
        <Genderless width={24} height={24} fill="#999" title="Genderless" />
      );
    }

    return null;
  })();

  return (
    <CardTitleContainer className={className}>
      <StyledCardTitle className="card-title">{name}</StyledCardTitle>

      <IconContainer>{Icon}</IconContainer>
    </CardTitleContainer>
  );
}

const IconContainer = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  min-width: 24px;
  min-height: 24px;
`;

const CardTitleContainer = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 10px;
`;

const StyledCardTitle = styled.h2`
  margin-right: 8px;
  transition: color 0.3s;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
  font-size: 24px;

  @media (max-width: 450px) {
    max-width: 130px;
    font-size: 18px;
  }
`;
