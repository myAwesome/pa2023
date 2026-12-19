import axios, { AxiosRequestConfig } from 'axios';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { LOCAL } from '../config/const';
import { getItemFromStorage, TOKEN_KEY } from '../utils/storage';
import { mapPostMonthsByYear, mapTasksByStatus } from '../utils/mappers';
import { getApiErrorMessage } from './error';
import { PostDayCount } from '../types';

dayjs.extend(utc);

const http = axios.create();

http.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    const message = getApiErrorMessage(error);
    const status = error.response?.status;
    console.error('API request failed', {
      url: error.config?.url,
      method: error.config?.method,
      status,
      message,
      data: error.response?.data,
    });

    if (status === 401) {
      window.location.replace('/auth/login');
    }

    error.message = message;
    return Promise.reject(error);
  },
);

const apiGetRequest = (url: string, config: AxiosRequestConfig) =>
  http.get(url, config);
const apiPostRequest = (url: string, data: any, config?: AxiosRequestConfig) =>
  http.post(url, data, config);
const apiPutRequest = (url: string, data: any, config: AxiosRequestConfig) =>
  http.put(url, data, config);
const apiPatchRequest = (url: string, data: any, config: AxiosRequestConfig) =>
  http.patch(url, data, config);
const apiDeleteRequest = (url: string, config: AxiosRequestConfig) =>
  http.delete(url, config);

const authConfig = () => ({
  headers: { authorization: getItemFromStorage(TOKEN_KEY) },
});

const apiLocalGetRequest = (url: string, config?: AxiosRequestConfig) =>
  apiGetRequest(`${LOCAL}/${url}`, { ...config, ...authConfig() });
const apiLocalPostRequest = (url: string, data: any) =>
  apiPostRequest(`${LOCAL}/${url}`, data, authConfig());
const apiLocalPutRequest = (url: string, data: any) =>
  apiPutRequest(`${LOCAL}/${url}`, data, authConfig());
const apiLocalPatchRequest = (url: string, data: any) =>
  apiPatchRequest(`${LOCAL}/${url}`, data, authConfig());
const apiLocalDeleteRequest = (url: string) =>
  apiDeleteRequest(`${LOCAL}/${url}`, authConfig());

export const getTransactionsByMonthAndYear = (year: number, month: number) =>
  apiLocalGetRequest(
    `transaction?y=${year}&m=${month + 1}&$sort[date]=-1`,
  ).then((resp) => resp.data?.data);
export const postTransaction = (data: any) =>
  apiLocalPostRequest(`transaction`, data).then((resp) => resp.data);
export const putTransaction = (id: number, data: any) =>
  apiLocalPutRequest(`transaction/${id}`, data).then((resp) => resp.data);
export const deleteTransaction = (id: number) =>
  apiLocalDeleteRequest(`transaction/${id}`).then((resp) => resp.data);

export const getTransactionsCategories = () =>
  apiLocalGetRequest(`transaction-category`).then((resp) => resp.data?.data);
export const postTransactionsCategories = (data: any) =>
  apiLocalPostRequest(`transaction-category`, data).then((resp) => resp.data);
export const patchTransactionCategory = (id: number | string, data: any) =>
  apiLocalPatchRequest(`transaction-category/${id}`, data).then(
    (resp) => resp.data,
  );
export const deleteTransactionCategory = (id: number | string) =>
  apiLocalDeleteRequest(`transaction-category/${id}`).then((resp) => resp.data);
export const getTransactionsStatistics = () =>
  apiLocalGetRequest(`transaction?statistics=1`).then((resp) => resp.data);

export const getNoteCategories = () =>
  apiLocalGetRequest('note-category').then((resp) => resp.data?.data);
export const postNoteCategory = (data: any) =>
  apiLocalPostRequest('note-category', data).then((resp) => resp.data);
export const putNoteCategory = (id: number, data: any) =>
  apiLocalPutRequest(`note-category/${id}`, data).then((resp) => resp.data);
export const deleteNoteCategory = (id: number) =>
  apiLocalDeleteRequest(`note-category/${id}`).then((resp) => resp.data);

export const getNotes = (categoryId: number | string) =>
  apiLocalGetRequest(`note?note_category=${categoryId}`).then(
    (resp) => resp.data?.data,
  );
export const postNote = (data: any) =>
  apiLocalPostRequest('note', data).then((resp) => resp.data);
export const editNote = (id: number, data: any) =>
  apiLocalPatchRequest(`note/${id}`, data).then((resp) => resp.data);
export const deleteNote = (id: number) =>
  apiLocalDeleteRequest(`note/${id}`).then((resp) => resp.data);

export const getWishes = () =>
  apiLocalGetRequest('wish').then((resp) => resp.data?.data);
export const postWish = (data: any) =>
  apiLocalPostRequest('wish', data).then((resp) => resp.data);
export const putWish = (id: number, data: any) =>
  apiLocalPutRequest(`wish/${id}`, data).then((resp) => resp.data);
export const deleteWish = (id: number) =>
  apiLocalDeleteRequest(`wish/${id}`).then((resp) => resp.data);

export const getPosts = () =>
  apiLocalGetRequest(`posts?&$sort[date]=-1&$limit=25`).then(
    (resp) => resp.data.data,
  );
export const getPostsHistory = () =>
  apiLocalGetRequest(`posts-history`).then((resp) => resp.data);
export const getPostsHistoryByDate = (md: string) =>
  apiLocalGetRequest(`posts-history?md=${md}`).then((resp) => resp.data);
export const deletePost = (id: number) =>
  apiLocalDeleteRequest(`posts/${id}`).then((resp) => resp.data);
export const editPost = (id: number, data: any) =>
  apiLocalPutRequest(`posts/${id}`, data).then((resp) => resp.data);
export const postComment = (data: any) => apiLocalPostRequest(`comments`, data);
export const postPost = (data: any) =>
  apiLocalPostRequest(`posts`, data).then((resp) => resp.data);
export const getContextSegments = ({
  date,
}: {
  date?: string;
} = {}) => {
  const query = date ? `?active=1&date=${encodeURIComponent(date)}` : '';
  return apiLocalGetRequest(`context-segments${query}`).then(
    (resp) => resp.data?.data || resp.data,
  );
};
export const postContextSegment = (data: {
  title: string;
  details: string;
  start_date: string;
  end_date: string | null;
}) => apiLocalPostRequest('context-segments', data).then((resp) => resp.data);
export const patchContextSegment = (
  id: number,
  data: {
    title?: string;
    details?: string;
    start_date?: string;
    end_date?: string | null;
  },
) =>
  apiLocalPatchRequest(`context-segments/${id}`, data).then(
    (resp) => resp.data,
  );
export const splitContextSegment = (
  id: number,
  data: {
    splitDate: string;
    newTitle?: string;
    newDetails?: string;
  },
) =>
  apiLocalPatchRequest(`context-segments/${id}`, {
    mode: 'split',
    ...data,
  }).then((resp) => resp.data);
export const deleteContextSegment = (id: number) =>
  apiLocalDeleteRequest(`context-segments/${id}`).then((resp) => resp.data);
export const getTags = (q = '') => {
  const query = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return apiLocalGetRequest(`tags${query}`).then((resp) => resp.data?.data);
};
export const postTag = (data: { name: string }) =>
  apiLocalPostRequest('tags', data).then((resp) => resp.data);

export const getYears = () =>
  apiLocalGetRequest(`posts-history?get=months`).then((resp) =>
    mapPostMonthsByYear(resp.data),
  );
export const getPostDays = (from: string): Promise<PostDayCount[]> =>
  apiLocalGetRequest(
    `posts-history?get=days&from=${encodeURIComponent(from)}`,
  ).then((resp) =>
    (Array.isArray(resp.data) ? resp.data : [])
      .filter((row: PostDayCount) => typeof row?.d === 'string')
      .map((row: PostDayCount) => ({
        d: row.d,
        count: Number(row.count) || 0,
      })),
  );
export const getMonth = (month: string) =>
  apiLocalGetRequest(`posts-history?ym=${month}`).then((resp) => resp.data);
export const getYearLabels = (year = new Date().getFullYear()) =>
  apiLocalGetRequest(`posts-history?y=${year}&get=labels`).then(
    (resp) => resp.data,
  );
export const searchPosts = ({
  q = '',
  startDate,
  endDate,
  page = 1,
  pageSize = 10,
}: {
  q?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
}) => {
  const params = [];
  if (q) params.push(`body[$like]=${encodeURIComponent(`%${q}%`)}`);
  if (startDate) params.push(`date[$gte]=${encodeURIComponent(startDate)}`);
  if (endDate) params.push(`date[$lte]=${encodeURIComponent(endDate)}`);
  if (pageSize) params.push(`$limit=${pageSize}`);
  if (page && page > 1) params.push(`$skip=${(page - 1) * pageSize}`);
  const queryString = params.length ? `?${params.join('&')}` : '';
  return apiLocalGetRequest(`posts${queryString}`);
};

export const getLabels = () =>
  apiLocalGetRequest('labels').then((resp) => resp.data?.data);
export const postLabel = (data: any) =>
  apiLocalPostRequest('labels', data).then((resp) => resp.data);
export const putLabel = (id: number, data: any) =>
  apiLocalPutRequest(`labels/${id}`, data).then((resp) => resp.data);
export const deleteLabel = (id: number) =>
  apiLocalDeleteRequest(`labels/${id}`).then((resp) => resp.data);

export const deleteLabelFromPost = (postId: number, labelId: number) =>
  apiLocalDeleteRequest(
    `post-labels/?post_id=${postId}&label_id=${labelId}`,
  ).then((resp) => resp.data);
export const addLabelToPost = (postId: number, labelId: number) =>
  apiLocalPostRequest(`post-labels`, {
    post_id: postId,
    label_id: labelId,
  }).then((resp) => resp.data);

export const getProjects = () =>
  apiLocalGetRequest('projects').then((resp) => resp.data?.data);
export const getProject = (id: number | string) =>
  apiLocalGetRequest(`projects/${id}`).then((resp) => resp.data);
export const postProject = (data: any) =>
  apiLocalPostRequest('projects', data).then((resp) => resp.data);
export const putProject = (id: number, data: any) =>
  apiLocalPutRequest(`projects/${id}`, data).then((resp) => resp.data);
export const getTasks = (id: number | string) =>
  apiLocalGetRequest(`tasks?project_id=${id}`)
    .then((resp) => resp.data?.data)
    .then(mapTasksByStatus);

export const getInProgress = () =>
  apiLocalGetRequest(`tasks?status=in_progress`).then(
    (resp) => resp.data?.data,
  );
export const editTask = (id: number, data: any) =>
  apiLocalPatchRequest(`tasks/${id}`, data).then((resp) => resp.data);
export const postTask = (data: any) =>
  apiLocalPostRequest(`tasks`, data).then((resp) => resp.data);
export const deleteTask = (id: number) =>
  apiLocalDeleteRequest(`tasks/${id}`).then((resp) => resp.data);

export const getLts = () =>
  apiLocalGetRequest(`last-time`).then((resp) => resp.data?.data);
export const getExpiredLts = () =>
  apiLocalGetRequest(`last-time?expired=1`).then((resp) => resp.data?.data);
export const postLT = (data: any) =>
  apiLocalPostRequest(`last-time`, data).then((resp) => resp.data);
export const editLT = (id: number, data: any) =>
  apiLocalPatchRequest(`last-time/${id}`, data).then((resp) => resp.data);
export const deleteLT = (id: number) =>
  apiLocalDeleteRequest(`last-time/${id}`).then((resp) => resp.data);

export const sendLogin = (data: any) =>
  apiPostRequest(`${LOCAL}/authentication`, { ...data, strategy: 'local' });
export const sendRegistration = (data: any) =>
  apiPostRequest(`${LOCAL}/users`, data);
export const requestForgotPassword = (email: string) =>
  apiPostRequest(`${LOCAL}/password-management`, {
    action: 'forgot-password',
    email,
  }).then((resp) => resp.data);
export const resetForgotPassword = ({
  email,
  token,
  password,
}: {
  email: string;
  token: string;
  password: string;
}) =>
  apiPostRequest(`${LOCAL}/password-management`, {
    action: 'reset-password',
    email,
    token,
    password,
  }).then((resp) => resp.data);
export const changePassword = ({
  currentPassword,
  newPassword,
}: {
  currentPassword: string;
  newPassword: string;
}) =>
  apiLocalPostRequest(`password-management`, {
    action: 'change-password',
    currentPassword,
    newPassword,
  }).then((resp) => resp.data);

export const getPeriods = () =>
  apiLocalGetRequest(`periods?$limit=200`).then((resp) => resp.data?.data);
export const postPeriod = (data: any) =>
  apiLocalPostRequest(`periods`, data).then((resp) => resp.data);
export const deletePeriod = (id: number) =>
  apiLocalDeleteRequest(`periods/${id}`).then((resp) => resp.data);
export const putPeriod = (id: number, data: any) =>
  apiLocalPutRequest(`periods/${id}`, data).then((resp) => resp.data);

export const geocodeLocation = (name: string) =>
  apiGetRequest(`https://geocoding-api.open-meteo.com/v1/search`, {
    params: {
      name,
      count: 1,
      language: 'en',
      format: 'json',
    },
  }).then((resp) => resp.data?.results?.[0] || null);

export const getHistoricalWeather = ({
  latitude,
  longitude,
  date,
}: {
  latitude: number;
  longitude: number;
  date: string;
}) =>
  apiGetRequest(`https://archive-api.open-meteo.com/v1/archive`, {
    params: {
      latitude,
      longitude,
      start_date: date,
      end_date: date,
      daily:
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum',
      timezone: 'auto',
    },
  }).then((resp) => resp.data);

export const getUser = () =>
  apiLocalGetRequest(`users/me`).then((resp) => resp.data);
export const editUser = (data: any) =>
  apiLocalPatchRequest(`users/me`, data).then((resp) => resp.data);

export const getCountdowns = () =>
  apiLocalGetRequest(`countdown`).then((resp) => resp.data?.data);
export const postCountdown = (data: any) =>
  apiLocalPostRequest(`countdown`, data).then((resp) => resp.data);
export const deleteCountdown = (id: number) =>
  apiLocalDeleteRequest(`countdown/${id}`).then((resp) => resp.data);
export const editCountdown = (id: number, data: any) =>
  apiLocalPutRequest(`countdown/${id}`, data).then((resp) => resp.data);

export const getWatch = (params?: Record<string, any>) =>
  apiLocalGetRequest(`watch`, { params }).then((resp) => resp.data?.data);
export const postWatch = (data: any) =>
  apiLocalPostRequest(`watch`, data).then((resp) => resp.data);
export const editWatch = (id: number, data: any) =>
  apiLocalPatchRequest(`watch/${id}`, data).then((resp) => resp.data);
export const deleteWatch = (id: number) =>
  apiLocalDeleteRequest(`watch/${id}`).then((resp) => resp.data);
