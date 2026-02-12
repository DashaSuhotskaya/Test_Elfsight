import axios from 'axios';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback
} from 'react';
import { getFiltersFromURL, getPageFromURL } from '../../utils/urlParams';

const API_URL = 'https://rickandmortyapi.com/api/character';

export function DataProvider({ children }) {
  const [activePage, setActivePage] = useState(getPageFromURL);
  const [characters, setCharacters] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isError, setIsError] = useState(false);
  const [info, setInfo] = useState({});
  const [filters, setFiltersState] = useState(getFiltersFromURL);

  useEffect(() => {
    const params = {};

    if (filters.name) {
      params.name = filters.name;
    }

    if (filters.status) {
      params.status = filters.status;
    }

    if (filters.gender) {
      params.gender = filters.gender;
    }

    if (filters.species) {
      params.species = filters.species;
    }

    if (filters.type) {
      params.type = filters.type;
    }

    // API пагинация: страницы начинаются с 1
    params.page = activePage + 1;

    setIsFetching(true);
    setIsError(false);

    axios
      .get(API_URL, { params })
      .then(({ data }) => {
        setCharacters(data.results);
        setInfo(data.info);
        setIsFetching(false);
      })
      .catch((e) => {
        console.error(e);
        setIsError(true);
        setCharacters([]);
        setInfo({});
        setIsFetching(false);
      });
  }, [filters, activePage]);

  const updateFilters = useCallback(
    (updater) => {
      setFiltersState((prev) => {
        const nextFilters =
          typeof updater === 'function' ? updater(prev) : updater || {};

        // при изменении фильтров всегда возвращаемся на первую страницу
        if (activePage !== 0) {
          setActivePage(0);
        }

        return nextFilters;
      });
    },
    [activePage]
  );

  const dataValue = useMemo(
    () => ({
      activePage,
      setActivePage,
      characters,
      isFetching,
      isError,
      info,
      filters,
      setFilters: updateFilters
    }),
    [activePage, characters, isFetching, isError, info, filters, updateFilters]
  );

  return (
    <DataContext.Provider value={dataValue}>{children}</DataContext.Provider>
  );
}

const DataContext = createContext({});

export const useData = () => useContext(DataContext);
