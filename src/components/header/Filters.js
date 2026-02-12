import { useRef, useEffect, useState, useCallback } from 'react';
import styled from 'styled-components';
import { useData } from '../providers';
import { updateURL, clearURL, DEFAULT_FILTERS } from '../../utils/urlParams';
import { fetchFilterOptions } from '../../utils/filterOptionsApi';

const OPTION_HOVER_BG = '#E5F2DA';

const INITIAL_FILTER_OPTIONS = {
  statusOptions: [{ value: '', label: 'Status' }],
  genderOptions: [{ value: '', label: 'Gender' }],
  speciesOptions: [{ value: '', label: 'Species' }]
};

function CustomSelect({ name, value, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleMouseDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);

    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  const handleOptionClick = (event) => {
    const optionValue = event.currentTarget.dataset.value ?? '';
    onChange({ target: { name, value: optionValue } });
    setIsOpen(false);
  };

  const hasValue = value !== '';

  const handleTriggerClick = () => {
    setIsOpen((prev) => !prev);
  };

  const handleClearClick = (event) => {
    event.stopPropagation();
    onChange({ target: { name, value: '' } });
  };

  const handleTriggerKeyDown = (evt) => {
    if (evt.key === 'Enter' || evt.key === ' ') {
      evt.preventDefault();
      handleTriggerClick();
    }
  };

  return (
    <SelectContainer ref={containerRef}>
      <SelectTrigger
        role="button"
        tabIndex={0}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        $isOpen={isOpen}
        $isEmpty={selectedOption.value === ''}
      >
        <SelectTriggerLabel $isEmpty={selectedOption.value === ''}>
          {selectedOption.label}
        </SelectTriggerLabel>
        {hasValue && !isOpen ? (
          <ClearButton
            type="button"
            onClick={handleClearClick}
            aria-label="Очистить"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 12L8 8L12 12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M4 4L8 8L12 4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </ClearButton>
        ) : (
          <SelectChevron $isOpen={isOpen} aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 10L8 6L12 10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </SelectChevron>
        )}
      </SelectTrigger>
      {isOpen && (
        <SelectDropdown role="listbox">
          {options
            .filter((option) => option.value !== '')
            .map((option) => (
              <SelectOption
                key={option.value}
                type="button"
                role="option"
                data-value={option.value}
                onClick={handleOptionClick}
                $isSelected={option.value === value}
              >
                {option.label}
              </SelectOption>
            ))}
        </SelectDropdown>
      )}
    </SelectContainer>
  );
}

export function Filters() {
  const { filters, setFilters, setActivePage } = useData();
  const [draftFilters, setDraftFilters] = useState(filters);
  const [filterOptions, setFilterOptions] = useState(INITIAL_FILTER_OPTIONS);

  useEffect(() => {
    setDraftFilters(filters);
  }, [filters]);

  useEffect(() => {
    fetchFilterOptions()
      .then(setFilterOptions)
      .catch(() => {});
  }, []);

  const handleChange = useCallback((event) => {
    const { name, value } = event.target;

    setDraftFilters((prev) => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleApply = useCallback(() => {
    setFilters(draftFilters);
    updateURL(draftFilters, 0);
    setActivePage(0);
  }, [draftFilters, setFilters, setActivePage]);

  const handleReset = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    clearURL();
    setActivePage(0);
  }, [setFilters, setActivePage]);

  return (
    <FiltersWrapper>
      <FiltersRow>
        <CustomSelect
          name="status"
          value={draftFilters.status}
          options={filterOptions.statusOptions}
          onChange={handleChange}
        />

        <CustomSelect
          name="gender"
          value={draftFilters.gender}
          options={filterOptions.genderOptions}
          onChange={handleChange}
        />

        <CustomSelect
          name="species"
          value={draftFilters.species}
          options={filterOptions.speciesOptions}
          onChange={handleChange}
        />
      </FiltersRow>

      <FiltersRow>
        <Input
          name="name"
          value={draftFilters.name ?? ''}
          placeholder="Name"
          onChange={handleChange}
        />

        <Input
          name="type"
          value={draftFilters.type ?? ''}
          placeholder="Type"
          onChange={handleChange}
        />

        <ButtonGroup>
          <ApplyButton type="button" onClick={handleApply}>
            Apply
          </ApplyButton>

          <ResetButton type="button" onClick={handleReset}>
            Reset
          </ResetButton>
        </ButtonGroup>
      </FiltersRow>
    </FiltersWrapper>
  );
}

const MOBILE_BREAKPOINT = 530;

const FiltersWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
  max-width: 100%;
  align-items: center;

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    width: 100%;
    max-width: 320px;
  }

  @media (min-width: 1520px) {
    align-items: flex-end;
  }
`;

const TABLET_BREAKPOINT_MIN = MOBILE_BREAKPOINT + 1;
const TABLET_BREAKPOINT_MAX = 1519;
const TABLET_INPUT_WIDTH = 200;
const DESKTOP_INPUT_WIDTH = 180;

const FiltersRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;

  & > * {
    min-width: 140px;
  }

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    flex-direction: column;
    width: 100%;
    max-width: 320px;

    & > * {
      width: 100%;
      min-width: 0;
    }
  }

  @media (min-width: ${TABLET_BREAKPOINT_MIN}px) and (max-width: ${TABLET_BREAKPOINT_MAX}px) {
    & > * {
      width: ${TABLET_INPUT_WIDTH}px;
      min-width: ${TABLET_INPUT_WIDTH}px;
      flex: 0 0 ${TABLET_INPUT_WIDTH}px;
    }
  }

  @media (min-width: 1520px) {
    justify-content: flex-end;

    & > * {
      width: ${DESKTOP_INPUT_WIDTH}px;
      min-width: ${DESKTOP_INPUT_WIDTH}px;
      flex: 0 0 ${DESKTOP_INPUT_WIDTH}px;
    }
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 10px;
  min-width: 140px;

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    flex-direction: column;
    width: 100%;
    min-width: 0;
  }

  @media (min-width: ${TABLET_BREAKPOINT_MIN}px) and (max-width: ${TABLET_BREAKPOINT_MAX}px) {
    width: ${TABLET_INPUT_WIDTH}px;
    min-width: ${TABLET_INPUT_WIDTH}px;
    flex: 0 0 ${TABLET_INPUT_WIDTH}px;
  }

  @media (min-width: 1520px) {
    width: ${DESKTOP_INPUT_WIDTH}px;
    min-width: ${DESKTOP_INPUT_WIDTH}px;
    flex: 0 0 ${DESKTOP_INPUT_WIDTH}px;
  }
`;

const ApplyButton = styled.button`
  flex: 1 1 50%;
  min-width: 0;
  padding: 8px 12px;

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    width: 100%;
  }
  border-radius: 6px;
  border: 1px solid #83bf46;
  background-color: #1b2433;
  color: #83bf46;
  font-size: 14px;
  cursor: pointer;
  outline: none;

  &:hover {
    background-color: #83bf46;
    color: #fff;
  }
`;

const ResetButton = styled.button`
  flex: 1 1 50%;
  min-width: 0;
  padding: 8px 12px;

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    width: 100%;
  }
  border-radius: 6px;
  border: 1px solid #e74c3c;
  background-color: #1b2433;
  color: #e74c3c;
  font-size: 14px;
  cursor: pointer;
  outline: none;

  &:hover {
    background-color: #e74c3c;
    color: #fff;
  }
`;

const INPUT_BG_ACTIVE = '#334466';

const Input = styled.input`
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #83bf46;
  background-color: #1b2433;
  color: #fff;
  font-size: 14px;
  outline: none;
  overflow: hidden;
  text-overflow: ellipsis;

  &::placeholder {
    color: #9e9e9e;
  }

  &:hover,
  &:focus {
    background-color: ${INPUT_BG_ACTIVE};
    box-shadow: 0 0 0 1px #83bf46;
  }
`;

const SelectContainer = styled.div`
  position: relative;
  min-width: 140px;

  @media (max-width: ${MOBILE_BREAKPOINT}px) {
    min-width: 0;
  }
`;

const SelectTrigger = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #83bf46;
  background-color: ${(p) => (p.$isOpen ? INPUT_BG_ACTIVE : '#1b2433')};
  font-size: 14px;
  outline: none;
  text-align: left;
  cursor: pointer;

  &:hover {
    background-color: ${INPUT_BG_ACTIVE};
    box-shadow: 0 0 0 1px #83bf46;
  }

  &:focus {
    background-color: ${INPUT_BG_ACTIVE};
    box-shadow: 0 0 0 1px #83bf46;
  }
`;

const SelectTriggerLabel = styled.span`
  color: ${(p) => (p.$isEmpty ? '#9e9e9e' : '#fff')};
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ACCENT_COLOR = '#83bf46';

const SelectChevron = styled.span`
  flex-shrink: 0;
  display: inline-flex;
  color: #f5f5f5;
  transform: ${(p) => (p.$isOpen ? 'rotate(0deg)' : 'rotate(180deg)')};

  ${SelectTrigger}:hover & {
    color: ${ACCENT_COLOR};
  }
`;

const ClearButton = styled.button`
  flex-shrink: 0;
  display: inline-flex;
  padding: 0;
  margin: 0;
  border: none;
  background: none;
  cursor: pointer;
  color: #f5f5f5;

  &:hover {
    color: ${ACCENT_COLOR};
  }
`;

const OPTION_HEIGHT = 34;

const SelectDropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin: 4px 0 0;
  padding: 4px 0;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  background-color: #fff;
  z-index: 10;
  max-height: ${5 * OPTION_HEIGHT + 8}px;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
`;

const SelectOption = styled.button`
  display: block;
  width: 100%;
  min-height: ${OPTION_HEIGHT}px;
  padding: 8px 12px;
  color: #1b2433;
  font-size: 14px;
  font-weight: ${(p) => (p.$isSelected ? 'bold' : 'normal')};
  cursor: pointer;
  background: none;
  border: none;
  text-align: left;
  box-sizing: border-box;

  &:hover {
    background-color: ${OPTION_HOVER_BG};
  }
`;
