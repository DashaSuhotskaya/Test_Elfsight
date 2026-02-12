import axios from 'axios';

const API_URL = 'https://rickandmortyapi.com/api/character';

const PLACEHOLDER_LABELS = {
  status: 'Status',
  gender: 'Gender',
  species: 'Species'
};

function toOptions(values, placeholderKey) {
  const label = PLACEHOLDER_LABELS[placeholderKey];
  const placeholder = [{ value: '', label }];
  const sorted = Array.from(values).filter(Boolean).sort();

  return [...placeholder, ...sorted.map((s) => ({ value: s, label: s }))];
}

export function fetchFilterOptions() {
  return axios.get(API_URL).then(({ data }) => {
    const pages = data.info?.pages ?? 1;
    const statusSet = new Set();
    const genderSet = new Set();
    const speciesSet = new Set();

    function collectFromResults(results) {
      results.forEach((char) => {
        if (char.status) {
          statusSet.add(char.status);
        }
        if (char.gender) {
          genderSet.add(char.gender);
        }
        if (char.species) {
          speciesSet.add(char.species);
        }
      });
    }

    collectFromResults(data.results);

    const fetchPage = (page) =>
      axios.get(API_URL, { params: { page } }).then((res) => {
        collectFromResults(res.data.results);
      });

    const rest = [];
    for (let page = 2; page <= pages; page += 1) {
      rest.push(fetchPage(page));
    }

    return Promise.all(rest).then(() => ({
      statusOptions: toOptions(statusSet, 'status'),
      genderOptions: toOptions(genderSet, 'gender'),
      speciesOptions: toOptions(speciesSet, 'species')
    }));
  });
}
