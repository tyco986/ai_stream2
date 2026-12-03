import { backend } from '#/api/backend';
import {
  LOG_DISABLE_PATH,
  LOG_ENABLE_PATH,
  LOG_LIST_PATH,
  LOG_LOGGERS_PATH,
  LOG_STATUS_PATH,
} from '#/constants/log_const';

export type LogRecord = Record<string, unknown>;

export type LogGetData = Record<string, Record<string, { content?: LogRecord[] }>>;

export interface LogStatus {
  enabled: boolean;
}

export interface LogListQuery {
  date: string;
  page: string;
}

export const getLogs = (params: LogListQuery) =>
  backend.get<LogGetData>(LOG_LIST_PATH, { params });

export const removeLogs = (params: { page?: string } = {}) =>
  backend.delete(LOG_LIST_PATH, { params });

export const enableLogs = () => backend.post<LogStatus>(LOG_ENABLE_PATH);

export const disableLogs = () => backend.post<LogStatus>(LOG_DISABLE_PATH);

export const statusLogs = () => backend.get<LogStatus>(LOG_STATUS_PATH);

export const getLoggers = () => backend.get<string[]>(LOG_LOGGERS_PATH);
