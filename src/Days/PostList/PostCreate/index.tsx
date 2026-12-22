import React from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query';
import { getContextSegments, postPost } from '../../../shared/api/routes';
import { useCreateMutation } from '../../../shared/hooks/useCreateMutation';
import { ContextSegmentType } from '../../../shared/types';
import { dateToMySQLFormat } from '../../../shared/utils/mappers';
import { tokens } from '../../../shared/config/theme';
import MarkdownToolbar from '../../../shared/components/MarkdownToolbar';
import MarkdownRenderer from '../../../shared/components/MarkdownRenderer';
import TagMentionsInput from '../../../shared/components/TagMentionsInput';
import { ContextSegmentDialogue } from '../../PostShow/ContextSegmentDialogue';

dayjs.extend(utc);

const createPost = (body: string, date: string) => ({
  body,
  date: dateToMySQLFormat(date),
});

const toInputDate = (value?: string | null): string => {
  if (!value) {
    return '';
  }
  const normalized = dayjs(value);
  if (normalized.isValid()) {
    return normalized.format('YYYY-MM-DD');
  }
  return value.slice(0, 10);
};

const normalizeSegments = (val: any): ContextSegmentType[] => {
  if (Array.isArray(val)) {
    return val;
  }
  if (Array.isArray(val?.data)) {
    return val.data;
  }
  return [];
};

const keyHint = { color: tokens.accent };

const dateButtonSx = (isActive: boolean) => ({
  height: 32,
  px: 1,
  fontSize: 13,
  color: isActive ? tokens.accentInk : tokens.textSoft,
  backgroundColor: isActive ? tokens.accent : 'transparent',
  fontWeight: isActive ? 600 : 400,
  '&:hover': {
    backgroundColor: isActive ? tokens.accent : 'rgba(255,255,255,0.06)',
  },
});

const PostCreate = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const today = dayjs().format('YYYY-MM-DD');
  const yesterday = dayjs().subtract(1, 'days').format('YYYY-MM-DD');
  const [value, setValue] = React.useState('');
  const [isPreview, setIsPreview] = React.useState(false);
  const [isEditorOpen, setEditorOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLTextAreaElement | HTMLInputElement | null>(
    null,
  );
  const [date, setDate] = React.useState(today);
  const dateInputRef = React.useRef<HTMLInputElement | null>(null);
  const isCustomDate = date !== today && date !== yesterday;
  const [isAddContextOpen, setAddContextOpen] = React.useState(false);
  const [selectedContext, setSelectedContext] =
    React.useState<ContextSegmentType | null>(null);
  const contextQuery = useQuery({
    queryKey: ['context_segments', date],
    queryFn: () => getContextSegments({ date }),
  });

  const createPostMutation = useCreateMutation(
    (payload: { body: string; date: string }) => postPost(payload),
    ['recent_posts'],
    (old: any[] = [], payload: { body: string; date: string }) => [
      {
        ...payload,
        id: 0,
        labels: [],
        comments: [],
        periods: [],
        context_segments: [],
      },
      ...old,
    ],
    () => {
      setValue('');
      setIsPreview(false);
      setEditorOpen(false);
    },
  );

  const handleSubmit = () => {
    if (value.trim()) {
      createPostMutation.mutate(createPost(value, date));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const openDatePicker = () => {
    try {
      dateInputRef.current?.showPicker();
    } catch {
      // Not supported here: the native input handles the tap itself.
    }
  };

  const appliedContext = normalizeSegments(contextQuery.data);
  const dateLabel = dayjs(date).format('YYYY-MM-DD ddd').toLowerCase();

  const dateRow = (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.75,
        px: 2,
        py: 1,
        borderBottom: `1px solid ${tokens.border}`,
        fontSize: 13,
      }}
    >
      <Box component="span" sx={{ color: tokens.accent }}>
        ›
      </Box>
      <Box component="span" sx={{ color: tokens.cyan, mr: 'auto' }}>
        {dateLabel}
      </Box>
      <ButtonBase
        sx={dateButtonSx(date === yesterday)}
        onClick={() => setDate(yesterday)}
      >
        <Box component="span" sx={date === yesterday ? undefined : keyHint}>
          [y]
        </Box>
        {isMobile ? 'est' : 'esterday'}
      </ButtonBase>
      <ButtonBase
        sx={dateButtonSx(date === today)}
        onClick={() => setDate(today)}
      >
        <Box component="span" sx={date === today ? undefined : keyHint}>
          [t]
        </Box>
        oday
      </ButtonBase>
      <Box
        sx={{
          position: 'relative',
          display: 'inline-flex',
          '&:hover > button': {
            backgroundColor: isCustomDate
              ? tokens.accent
              : 'rgba(255,255,255,0.06)',
          },
        }}
      >
        <ButtonBase
          aria-label="Pick entry date"
          sx={{ ...dateButtonSx(isCustomDate), gap: 0.5 }}
          onClick={openDatePicker}
        >
          <Box component="span" sx={isCustomDate ? undefined : keyHint}>
            [d]
          </Box>
          <CalendarTodayIcon sx={{ fontSize: 15 }} />
        </ButtonBase>
        {/* Covers the button so that a tap lands on the native input, which
            opens the picker even where showPicker() is not supported. */}
        <Box
          component="input"
          type="date"
          ref={dateInputRef}
          tabIndex={-1}
          aria-hidden
          value={date}
          max={today}
          onClick={openDatePicker}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            e.target.value && setDate(e.target.value)
          }
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            minWidth: 0,
            p: 0,
            border: 0,
            opacity: 0,
            cursor: 'pointer',
            colorScheme: 'dark',
            '&::-webkit-calendar-picker-indicator': { display: 'none' },
          }}
        />
      </Box>
    </Box>
  );

  const editor = isPreview ? (
    <Box sx={{ minHeight: 140, px: 2, py: 1.5, fontSize: 15 }}>
      <MarkdownRenderer body={value || '_nothing to preview_'} />
    </Box>
  ) : (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        '& .MuiInput-root::before, & .MuiInput-root::after': {
          display: 'none',
        },
        '& textarea': { fontSize: 15, lineHeight: 1.6 },
        '& textarea::placeholder': { color: tokens.textDim, opacity: 1 },
      }}
    >
      <TagMentionsInput
        value={value}
        onChange={setValue}
        inputRef={inputRef}
        rows={isMobile ? 14 : 5}
        variant="standard"
      />
    </Box>
  );

  const contextRow = (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}
    >
      <Box component="span" sx={{ fontSize: 13, color: tokens.textDim }}>
        ctx
      </Box>
      {appliedContext.map((segment) => (
        <ButtonBase
          key={segment.id}
          onClick={() => setSelectedContext(segment)}
          sx={{
            height: 30,
            px: 1,
            fontSize: 13,
            border: `1px solid ${tokens.borderStrong}`,
            color: tokens.text,
          }}
        >
          {segment.title}
        </ButtonBase>
      ))}
      <ButtonBase
        onClick={() => setAddContextOpen(true)}
        sx={{
          height: 30,
          px: 1,
          fontSize: 13,
          border: `1px dashed ${tokens.borderStrong}`,
          color: tokens.textDim,
        }}
      >
        + add
      </ButtonBase>
    </Box>
  );

  const toolbar = (
    <Box
      sx={{
        '& > div': { m: 0 },
        '& .MuiButton-root': isMobile ? { minWidth: 44, height: 44 } : {},
      }}
    >
      <MarkdownToolbar
        value={value}
        onChange={setValue}
        inputRef={inputRef}
        isPreview={isPreview}
        onTogglePreview={() => setIsPreview((prev) => !prev)}
      />
    </Box>
  );

  const saveButton = (
    <Button
      variant="contained"
      onClick={handleSubmit}
      disabled={!value.trim() || createPostMutation.isPending}
      aria-label="save"
      sx={{
        height: 40,
        px: 2,
        // The label has its own brackets, so drop the ones from the theme.
        '&::before, &::after': { display: 'none' },
      }}
    >
      [s]ave
    </Button>
  );

  const dialogs = (
    <ContextSegmentDialogue
      isOpen={!!selectedContext || isAddContextOpen}
      selectedContext={selectedContext}
      onClose={() => {
        setSelectedContext(null);
        setAddContextOpen(false);
      }}
      invalidateQueries={['context_segments', date]}
      postDate={toInputDate(date)}
    />
  );

  if (isMobile) {
    return (
      <>
        <ButtonBase
          onClick={() => setEditorOpen(true)}
          aria-label="Write a new entry"
          sx={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: 1.25,
            width: '100%',
            mt: 1.25,
            px: 1.75,
            pt: 2.25,
            pb: 1.5,
            border: `1px solid ${tokens.borderStrong}`,
            textAlign: 'left',
          }}
        >
          <Box
            component="span"
            sx={{
              position: 'absolute',
              top: -10,
              left: 10,
              px: '6px',
              backgroundColor: tokens.bg,
              fontSize: 12,
              lineHeight: '18px',
              '&::before': { content: '"┤ "' },
              '&::after': { content: '" ├"' },
            }}
          >
            new entry
          </Box>
          <Box component="span" sx={{ fontSize: 15, color: tokens.textDim }}>
            <Box component="span" sx={{ color: tokens.accent }}>
              &gt;{' '}
            </Box>
            {value ? value.split('\n')[0] : 'write about today'}
            <Box
              component="span"
              aria-hidden
              sx={{
                color: tokens.accent,
                animation: 'pa-blink 1s steps(1) infinite',
                '@keyframes pa-blink': { '50%': { opacity: 0 } },
                '@media (prefers-reduced-motion: reduce)': {
                  animation: 'none',
                },
              }}
            >
              ▌
            </Box>
          </Box>
          <Box
            component="span"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 13 }}
          >
            <Box component="span" sx={{ flex: 1, color: tokens.textDim }}>
              {dateLabel}
              {appliedContext[0] ? ` · ${appliedContext[0].title}` : ''}
            </Box>
            <Box
              component="span"
              sx={{
                backgroundColor: tokens.accent,
                color: tokens.accentInk,
                fontWeight: 600,
                px: 1.25,
                py: 0.5,
              }}
            >
              [+]
            </Box>
          </Box>
        </ButtonBase>

        <Dialog
          fullScreen
          open={isEditorOpen}
          onClose={() => setEditorOpen(false)}
          aria-label="New entry"
          slotProps={{ paper: { sx: { border: 0 } } }}
        >
          <Box
            component="form"
            onKeyDown={handleKeyDown}
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              handleSubmit();
            }}
            sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}
          >
            <Box
              sx={{
                height: 52,
                pl: 0.5,
                pr: 1.5,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                backgroundColor: tokens.bar,
                borderBottom: `1px solid ${tokens.divider}`,
              }}
            >
              <IconButton
                aria-label="Close"
                onClick={() => setEditorOpen(false)}
                sx={{
                  width: 44,
                  height: 44,
                  color: tokens.text,
                  fontSize: 15,
                  fontFamily: 'inherit',
                }}
              >
                [x]
              </IconButton>
              <Box sx={{ flex: 1 }}>new entry</Box>
              {saveButton}
            </Box>
            {dateRow}
            <Box sx={{ flex: 1 }}>{editor}</Box>
            <Box
              sx={{ px: 2, py: 1, borderTop: `1px dashed ${tokens.divider}` }}
            >
              {contextRow}
            </Box>
            <Box
              sx={{
                px: 1,
                pt: 0.5,
                pb: 2,
                backgroundColor: tokens.bar,
                borderTop: `1px solid ${tokens.divider}`,
              }}
            >
              {toolbar}
            </Box>
          </Box>
        </Dialog>
        {dialogs}
      </>
    );
  }

  return (
    <Box
      component="form"
      onKeyDown={handleKeyDown}
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        handleSubmit();
      }}
      sx={{ border: `1px solid ${tokens.borderStrong}` }}
    >
      {dateRow}
      {editor}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          pb: 2,
        }}
      >
        {contextRow}
        <Box sx={{ flex: 1 }} />
        {toolbar}
        <Box component="span" sx={{ fontSize: 12, color: tokens.textDim }}>
          ⌘↵
        </Box>
        {saveButton}
      </Box>
      {dialogs}
    </Box>
  );
};

export default PostCreate;
