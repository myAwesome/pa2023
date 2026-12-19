import React from 'react';
import { Box } from '@mui/material';
import { CommentType } from '../../../shared/types';
import { tokens } from '../../../shared/config/theme';

type Props = {
  comment: CommentType;
};

const PostComment = ({ comment }: Props) => (
  <Box sx={{ display: 'flex', gap: 1, fontSize: 13, lineHeight: 1.6 }}>
    <Box component="span" sx={{ color: tokens.textDim, flex: 'none' }}>
      └ {comment.date.slice(5, 10)}
    </Box>
    <Box component="span" sx={{ color: tokens.textSoft, minWidth: 0 }}>
      {comment.body}
    </Box>
  </Box>
);

export default PostComment;
