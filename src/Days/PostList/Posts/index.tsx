import React from 'react';
import { Box } from '@mui/material';
import { QueryKey } from '@tanstack/react-query';
import PostShow from '../../PostShow';
import { LabelType, PostType } from '../../../shared/types';

type Props = {
  labels: LabelType[];
  posts: PostType[];
  searchTerm?: string;
  invalidateQueries: QueryKey;
};

const Posts = ({ labels, posts, searchTerm, invalidateQueries }: Props) => {
  const safePosts = Array.isArray(posts) ? posts : [];
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {safePosts.map((p, i) => (
        <PostShow
          key={p.id}
          post={{ ...p, labels: p.labels || [] }}
          labels={labels}
          searchTerm={searchTerm}
          invalidateQueries={invalidateQueries}
          isFirst={i === 0}
        />
      ))}
    </Box>
  );
};

export default Posts;
