import React, { FormEvent, Fragment } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import relativeTime from 'dayjs/plugin/relativeTime';
import Button from '@mui/material/Button';
import { Box, ButtonBase } from '@mui/material';
import {
  QueryKey,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  addLabelToPost,
  deleteLabelFromPost,
  deletePost,
  editPost,
  getContextSegments,
  getHistoricalWeather,
} from '../../shared/api/routes';
import { useUpdateMutation } from '../../shared/hooks/useUpdateMutation';
import { useDeleteMutation } from '../../shared/hooks/useDeleteMutation';
import {
  ContextSegmentType,
  LabelType,
  PeriodType,
  PostType,
} from '../../shared/types';
import { dateToMySQLFormat } from '../../shared/utils/mappers';
import { tokens } from '../../shared/config/theme';
import PostEdit from './PostEdit';
import PostComment from './PostComment';
import PostCommentEdit from './PostCommentEdit';
import PostPhotos from './PostPhotos';
import MarkdownRenderer from '../../shared/components/MarkdownRenderer';
import { ContextSegmentDialogue } from './ContextSegmentDialogue';

dayjs.extend(utc);
dayjs.extend(relativeTime);

type Props = {
  post: PostType;
  labels: LabelType[];
  searchTerm?: string;
  invalidateQueries: QueryKey;
  isFirst?: boolean;
};

const toDateOnly = (value: string | Date) => dayjs(value).format('YYYY-MM-DD');

const weatherCodeToLabel = (code?: number) => {
  if (code == null) return 'Unknown';
  if (code === 0) return 'Clear';
  if ([1, 2].includes(code)) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([85, 86].includes(code)) return 'Snow showers';
  if (code === 95) return 'Thunderstorm';
  if ([96, 99].includes(code)) return 'Thunderstorm + hail';
  return `WMO ${code}`;
};

const parseLocationDetails = (details?: string | null) => {
  if (!details) {
    return null;
  }
  const [latRaw, lonRaw] = details.split(',').map((val) => val.trim());
  const latitude = Number(latRaw);
  const longitude = Number(lonRaw);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return null;
  }
  return { latitude, longitude };
};

const getPeriodDurationDays = (period: PeriodType) => {
  if (!period.start || !period.end) {
    return Number.POSITIVE_INFINITY;
  }
  const start = dayjs(period.start);
  const end = dayjs(period.end);
  if (!start.isValid() || !end.isValid()) {
    return Number.POSITIVE_INFINITY;
  }
  return Math.max(end.diff(start, 'day'), 0);
};

const toOneDecimal = (value: unknown) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric.toFixed(1) : '?';
};

const PostShow = ({
  post,
  labels,
  searchTerm,
  invalidateQueries,
  isFirst = false,
}: Props) => {
  const queryClient = useQueryClient();
  const [deleteMode, setDeletedMode] = React.useState(false);
  const [isCommentOpen, setCommentOpen] = React.useState(false);
  const [isEdit, setIsEdit] = React.useState(false);
  const [isLabelsOpen, setLabelsOpen] = React.useState(false);
  const [selectedContext, setSelectedContext] =
    React.useState<ContextSegmentType | null>(null);
  const [weather, setWeather] = React.useState(post.weather || '');
  const postDate = toDateOnly(post.date);
  const [updateDate, setUpdateDate] = React.useState(postDate);
  React.useEffect(() => {
    setWeather(post.weather || '');
  }, [post.weather]);
  const contextByDate = useQuery({
    queryKey: ['context_segments', postDate],
    queryFn: () => getContextSegments({ date: postDate }),
    enabled: !Array.isArray(post.context_segments) && !!post.date,
  });
  const deletePostMutation = useDeleteMutation(
    () => deletePost(post.id),
    invalidateQueries,
    post.id,
  );
  const toggleLabelMutation = useUpdateMutation(
    ({ isActive, labelId }: { isActive: boolean; labelId: number }) =>
      isActive
        ? deleteLabelFromPost(post.id, labelId)
        : addLabelToPost(post.id, labelId),
    invalidateQueries,
    post.id,
    (
      { isActive, labelId }: { isActive: boolean; labelId: number },
      post: PostType,
    ) => ({
      labels: isActive
        ? post.labels.filter((l) => l !== labelId)
        : post.labels.concat(labelId),
    }),
  );
  const editPostMutation = useUpdateMutation(
    (body: string) =>
      editPost(post.id, { body, date: dateToMySQLFormat(updateDate) }),
    invalidateQueries,
    post.id,
    (body: string) => ({
      body,
      date: dateToMySQLFormat(updateDate),
    }),
    () => setIsEdit(false),
  );
  const weatherMutation = useMutation({
    mutationFn: (weatherLabel: string) =>
      editPost(post.id, {
        body: post.body,
        date: dateToMySQLFormat(postDate),
        weather: weatherLabel,
      }),
    onSuccess: (_, weatherLabel) => {
      setWeather(weatherLabel);
      if (invalidateQueries.length > 0) {
        queryClient.invalidateQueries({ queryKey: invalidateQueries });
      }
    },
  });

  const toggleDeleteMode = () => {
    setDeletedMode(!deleteMode);
  };

  const handleSubmit = (e: FormEvent, updateText: string) => {
    e.preventDefault();
    editPostMutation.mutate(updateText);
  };

  const openContextDialog = (segment: ContextSegmentType) => {
    setSelectedContext(segment);
  };

  const handleFetchWeather = async () => {
    const locationPeriods = (post.periods || [])
      .filter((period) => period.is_location)
      .filter((period) => parseLocationDetails(period.location_details));
    if (!locationPeriods.length) {
      return;
    }
    const shortestLocation = locationPeriods.reduce((shortest, current) => {
      return getPeriodDurationDays(current) < getPeriodDurationDays(shortest)
        ? current
        : shortest;
    });
    const location = parseLocationDetails(shortestLocation.location_details);
    if (!location) {
      return;
    }
    const weatherData = await getHistoricalWeather({
      latitude: location.latitude,
      longitude: location.longitude,
      date: postDate,
    });
    const code = weatherData?.daily?.weather_code?.[0];
    const tMax = weatherData?.daily?.temperature_2m_max?.[0];
    const tMin = weatherData?.daily?.temperature_2m_min?.[0];
    const precipitation = weatherData?.daily?.precipitation_sum?.[0];
    const summary = `${weatherCodeToLabel(code)} ${toOneDecimal(
      tMax,
    )}/${toOneDecimal(tMin)}C, rain ${toOneDecimal(precipitation)}mm`;
    weatherMutation.mutate(summary);
  };

  const getHighlightedText = (text: string, highlight: string) => {
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <span>
        {' '}
        {parts.map((part, i) => (
          <Box
            component="span"
            key={i}
            sx={
              part.toLowerCase() === highlight.toLowerCase()
                ? {
                    backgroundColor: tokens.accent,
                    color: tokens.accentInk,
                    padding: '1px 3px',
                  }
                : {}
            }
          >
            {part}
          </Box>
        ))}{' '}
      </span>
    );
  };
  const contextSegments: ContextSegmentType[] = Array.isArray(
    post.context_segments,
  )
    ? post.context_segments
    : Array.isArray(contextByDate.data)
      ? (contextByDate.data as ContextSegmentType[])
      : Array.isArray((contextByDate.data as any)?.data)
        ? ((contextByDate.data as any).data as ContextSegmentType[])
        : [];

  const activeLabels = labels.filter((l) => post.labels.includes(l.id));
  const isBusy = post.id === 0 || editPostMutation.isPending;
  const dateObj = dayjs(postDate);
  const isOtherYear = dateObj.year() !== dayjs().year();
  const actionSx = {
    minWidth: 0,
    px: 0.5,
    fontSize: 12,
    color: tokens.textDim,
    '&:hover': { color: tokens.text, backgroundColor: 'transparent' },
  };

  return (
    <Box
      component="article"
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '44px 12px minmax(0, 1fr)',
          md: '104px 20px minmax(0, 1fr)',
        },
        columnGap: { xs: 1.25, md: 2 },
      }}
    >
      <Box
        title={dateObj.fromNow(true)}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          flexWrap: 'wrap',
          alignContent: 'flex-start',
          columnGap: 1,
          fontSize: { xs: 12, md: 13 },
          lineHeight: 1.4,
          pt: '2px',
        }}
      >
        {isEdit ? (
          <Box
            component="input"
            type="date"
            aria-label="Entry date"
            value={updateDate}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setUpdateDate(e.target.value)
            }
            sx={{
              width: '100%',
              border: 0,
              p: 0,
              background: 'transparent',
              color: tokens.cyan,
              font: 'inherit',
              colorScheme: 'dark',
            }}
          />
        ) : (
          <>
            <Box component="span" sx={{ color: tokens.text }}>
              {dateObj.format('MM-DD')}
            </Box>
            <Box component="span" sx={{ color: tokens.textDim }}>
              {dateObj.format('ddd').toLowerCase()}
            </Box>
            {isOtherYear && (
              <Box
                component="span"
                sx={{ color: tokens.cyan, flexBasis: { md: '100%' } }}
              >
                {dateObj.format('YYYY')}
              </Box>
            )}
          </>
        )}
      </Box>

      <Box
        aria-hidden
        sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        <Box
          sx={{
            width: 10,
            height: 10,
            mt: '5px',
            boxSizing: 'border-box',
            ...(isFirst
              ? { backgroundColor: tokens.accent }
              : { border: `2px solid #6B727B` }),
          }}
        />
        <Box sx={{ flex: 1, width: '1px', backgroundColor: tokens.border }} />
      </Box>

      <Box
        sx={{
          minWidth: 0,
          pb: { xs: 3.5, md: 4.5 },
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          fontSize: { xs: 14, md: 15 },
          lineHeight: 1.6,
          '& p': { m: 0 },
          '& p + p': { mt: 1 },
        }}
      >
        {deleteMode ? (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1.5,
              p: 1.5,
              border: `1px dashed ${tokens.red}`,
            }}
          >
            <Box component="span" sx={{ flex: 1, color: tokens.red }}>
              delete this entry?
            </Box>
            <Button onClick={() => setDeletedMode(false)} color="inherit">
              cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => deletePostMutation.mutate(undefined)}
            >
              delete
            </Button>
          </Box>
        ) : isEdit ? (
          <PostEdit
            body={post.body}
            onCancel={() => setIsEdit(false)}
            handleSubmit={handleSubmit}
          />
        ) : searchTerm ? (
          <p>
            {post.body.split('\n').map((item, key) => (
              <Fragment key={key}>
                {getHighlightedText(item, searchTerm)}
                <br />
              </Fragment>
            ))}
          </p>
        ) : (
          <MarkdownRenderer body={post.body} />
        )}

        {(weather ||
          activeLabels.length > 0 ||
          post.periods?.length > 0 ||
          contextSegments.length > 0) && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '2px 12px',
              fontSize: 12,
              lineHeight: '24px',
            }}
          >
            {weather ? (
              <Box component="span" sx={{ color: tokens.textDim }}>
                {weather}
              </Box>
            ) : null}
            {activeLabels.map((l) => (
              <Box
                component="span"
                key={l.id}
                sx={{ color: l.color_active || l.color || tokens.text }}
              >
                #{l.name}
              </Box>
            ))}
            {post.periods?.map((period) => (
              <Box
                component="span"
                key={period.id}
                sx={{ color: tokens.green }}
              >
                ~{period.name}
              </Box>
            ))}
            {contextSegments.map((segment) => (
              <ButtonBase
                key={segment.id}
                title={segment.details}
                onClick={() => openContextDialog(segment)}
                sx={{
                  font: 'inherit',
                  color: tokens.textDim,
                  '&:hover': { color: tokens.text },
                }}
              >
                ctx:{segment.title}
              </ButtonBase>
            ))}
          </Box>
        )}

        <PostPhotos
          date={postDate}
          extraAction={
            <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1 }}>
              <Button
                onClick={() => setIsEdit(true)}
                disabled={isBusy}
                sx={actionSx}
              >
                edit
              </Button>
              <Button
                onClick={() => setCommentOpen(true)}
                disabled={isBusy}
                sx={actionSx}
              >
                comment
              </Button>
              <Button
                onClick={() => setLabelsOpen((open) => !open)}
                disabled={isBusy}
                aria-expanded={isLabelsOpen}
                sx={actionSx}
              >
                #labels
              </Button>
              {!weather && (
                <Button
                  onClick={handleFetchWeather}
                  disabled={isBusy || weatherMutation.isPending}
                  sx={actionSx}
                >
                  {weatherMutation.isPending ? 'loading…' : '+ weather'}
                </Button>
              )}
              <Button
                onClick={toggleDeleteMode}
                disabled={isBusy}
                sx={actionSx}
              >
                delete
              </Button>
            </Box>
          }
        />

        {isLabelsOpen && (
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              p: 1,
              border: `1px dashed ${tokens.borderStrong}`,
            }}
          >
            {labels.map((l) => {
              const isActive = post.labels.includes(l.id);
              return (
                <ButtonBase
                  key={l.id}
                  aria-pressed={isActive}
                  onClick={() =>
                    toggleLabelMutation.mutate({ isActive, labelId: l.id })
                  }
                  sx={{
                    height: 30,
                    px: 1,
                    fontSize: 13,
                    border: `1px solid ${isActive ? l.color_active || tokens.accent : tokens.border}`,
                    color: isActive
                      ? l.color_active || tokens.text
                      : tokens.textDim,
                  }}
                >
                  #{l.name}
                </ButtonBase>
              );
            })}
          </Box>
        )}

        {post.comments.length > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {post.comments.map((comment) => (
              <PostComment key={comment.id} comment={comment} />
            ))}
          </Box>
        )}
        {isCommentOpen ? (
          <PostCommentEdit
            postId={post.id}
            onCancel={() => {
              setCommentOpen(false);
            }}
            invalidateQueries={invalidateQueries}
          />
        ) : null}
        <ContextSegmentDialogue
          isOpen={!!selectedContext}
          selectedContext={selectedContext}
          onClose={() => setSelectedContext(null)}
          invalidateQueries={invalidateQueries}
          postDate={postDate}
        />
      </Box>
    </Box>
  );
};

export default PostShow;
