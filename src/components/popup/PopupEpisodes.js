import { useEffect, useState } from 'react';
import styled, { css } from 'styled-components';
import axios from 'axios';
import { Loader, Text } from '../common';

const API_EPISODES_URL = 'https://rickandmortyapi.com/api/episode';

export function PopupEpisodes({ episodes }) {
  const [series, setSeries] = useState([]);
  const [isFetching, setIsFetching] = useState(true);
  const [isError, setIsError] = useState(false);

  const episodeIds = (() => {
    if (!Array.isArray(episodes) || !episodes.length) {
      return [];
    }

    return episodes.map((ep) => String(ep).match(/\d+$/)?.[0]).filter(Boolean);
  })();

  const episodeIdsKey = episodeIds.join(',');

  useEffect(() => {
    if (!episodeIdsKey) {
      setSeries([]);
      setIsFetching(false);

      return;
    }

    setIsFetching(true);
    setIsError(false);

    axios
      .get(`${API_EPISODES_URL}/${episodeIdsKey}`)
      .then(({ data }) => {
        setSeries(Array.isArray(data) ? data : [data]);
      })
      .catch((err) => {
        console.error(err);
        setIsError(true);
        setSeries([]);
      })
      .finally(() => {
        setIsFetching(false);
      });
  }, [episodeIdsKey]);

  if (isFetching) {
    return <Loader />;
  }

  if (isError) {
    return (
      <PopupEpisodesContainer>
        <Text>Failed to load episodes.</Text>
      </PopupEpisodesContainer>
    );
  }

  return (
    <PopupEpisodesContainer>
      <Text>Participated in episodes:</Text>

      <StyledPopupEpisodes _length={series.length}>
        {series?.map(({ id, name, episode }) => (
          <Episode key={id} _length={series.length}>
            <EpisodeMarking>
              {episode
                .replace(/S0?(\d+)/, 'Season $1 - ')
                .replace(/E0?(\d+)/, 'Ep. $1')}
            </EpisodeMarking>
            {name}
          </Episode>
        ))}
      </StyledPopupEpisodes>
    </PopupEpisodesContainer>
  );
}

const PopupEpisodesContainer = styled.div``;

const StyledPopupEpisodes = styled.div`
  display: flex;
  flex-direction: column;

  ${({ _length }) =>
    _length > 20 &&
    css`
      display: grid;
      grid-auto-flow: column;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: repeat(
        ${window.screen.width < 600 ? _length : Math.ceil(_length / 2)},
        1fr
      );

      & p {
        width: 95%;
        border-bottom: 2px solid #eee;
      }

      & span {
        margin-bottom: ${window.screen.width < 600 ? '10px' : 0};
      }
    `};

  ${window.screen.width < 600 && 'grid-template-columns: 1fr'};
`;

const Episode = styled.p`
  width: 100%;
  display: grid;
  align-items: center;
  padding: 10px 0;
`;

const EpisodeMarking = styled.span`
  margin-bottom: 8px;
  color: #83bf46;
`;
