#include "controllers/media_batch_controller.hpp"

#include "constants/media_const.hpp"
#include "db/database.hpp"
#include "response/response.hpp"

#include <drogon/MultiPart.h>
#include <drogon/drogon.h>

#include <chrono>
#include <exception>
#include <filesystem>
#include <set>
#include <stdexcept>

MediaBatchController::MediaBatchController() : service(Database::client()) {}

void MediaBatchController::batchCreate(const drogon::HttpRequestPtr& request,
                                       std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const auto body = request->getJsonObject();
  Json::Value items(Json::arrayValue);
  const bool hasItems = body && body->isMember(media::KEY_ITEMS) && (*body)[media::KEY_ITEMS].isArray();
  if (hasItems) {
    items = (*body)[media::KEY_ITEMS];
  }
  Json::Value data = media::BATCH_DATA();
  for (const auto& item : items) {
    try {
      data[media::KEY_UPDATED_ROWS].append(service.create(
          item.get(media::KEY_TYPE, Json::Value()), item.get(media::KEY_NAME, Json::Value()),
          item.get(media::KEY_WIDTH, Json::Value()), item.get(media::KEY_HEIGHT, Json::Value()),
          item.get(media::KEY_DURATION, Json::Value()), item.get(media::KEY_FPS, Json::Value()),
          item.get(media::KEY_CODEC, Json::Value()), item.get(media::KEY_SIZE, Json::Value()),
          item.get(media::KEY_MD5, Json::Value()), item.get(media::KEY_FOLDER, Json::Value()),
          item.get(media::KEY_CREATED_AT, Json::Value()), item.get(media::KEY_UPDATED_AT, Json::Value()),
          item.get(media::KEY_USER_ID, Json::Value())));
    } catch (const std::exception&) {
      data[media::KEY_FAILED_ROWS].append(item);
    }
  }
  data[media::KEY_UPDATED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_UPDATED_ROWS].size());
  data[media::KEY_FAILED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_FAILED_ROWS].size());
  data[media::KEY_SKIPPED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_SKIPPED_ROWS].size());
  const auto response = http::Response::ok(data, media::MSG_BATCH_CREATE_OK);
  logger.record(request, response, started);
  callback(response);
}

void MediaBatchController::batchUpload(const drogon::HttpRequestPtr& request,
                                       std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  drogon::HttpResponsePtr response;
  std::string errorText;
  try {
    drogon::MultiPartParser parser;
    const bool parsed = parser.parse(request) == 0;
    if (!parsed) {
      throw std::runtime_error(media::MSG_BATCH_UPLOAD_ERROR);
    }
    const auto& fields = parser.getParameters();
    const std::string userId = fields.count(media::KEY_USER_ID) ? fields.at(media::KEY_USER_ID) : "";
    Json::Value data = media::BATCH_DATA();
    for (const auto& file : parser.getFiles()) {
      try {
        const std::string content(file.fileData(), file.fileLength());
        data[media::KEY_UPDATED_ROWS].append(service.upload(userId, file.getFileName(), content));
      } catch (const std::exception&) {
        Json::Value failed;
        failed[media::KEY_NAME] = file.getFileName();
        data[media::KEY_FAILED_ROWS].append(failed);
      }
    }
    data[media::KEY_UPDATED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_UPDATED_ROWS].size());
    data[media::KEY_FAILED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_FAILED_ROWS].size());
    data[media::KEY_SKIPPED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_SKIPPED_ROWS].size());
    response = http::Response::ok(data, media::MSG_BATCH_UPLOAD_OK);
  } catch (const std::exception& error) {
    response = http::Response::error(drogon::k500InternalServerError, media::MSG_BATCH_UPLOAD_ERROR);
    errorText = error.what();
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void MediaBatchController::batchRemove(const drogon::HttpRequestPtr& request,
                                       std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const auto body = request->getJsonObject();
  Json::Value ids(Json::arrayValue);
  const bool hasIds = body && body->isMember(media::KEY_IDS) && (*body)[media::KEY_IDS].isArray();
  if (hasIds) {
    ids = (*body)[media::KEY_IDS];
  }
  Json::Value data = media::BATCH_DATA();
  for (const auto& id : ids) {
    try {
      service.removeFile(id.asString());
      data[media::KEY_UPDATED_ROWS].append(service.remove(id.asString()));
    } catch (const std::exception&) {
      Json::Value failed;
      failed[media::KEY_ID] = id.asString();
      data[media::KEY_FAILED_ROWS].append(failed);
    }
  }
  data[media::KEY_UPDATED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_UPDATED_ROWS].size());
  data[media::KEY_FAILED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_FAILED_ROWS].size());
  data[media::KEY_SKIPPED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_SKIPPED_ROWS].size());
  const auto response = http::Response::ok(data, media::MSG_BATCH_REMOVE_OK);
  logger.record(request, response, started);
  callback(response);
}

void MediaBatchController::batchRemoveFolder(const drogon::HttpRequestPtr& request,
                                             std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const auto body = request->getJsonObject();
  Json::Value folders(Json::arrayValue);
  const bool hasFolders = body && body->isMember(media::KEY_FOLDERS) && (*body)[media::KEY_FOLDERS].isArray();
  if (hasFolders) {
    folders = (*body)[media::KEY_FOLDERS];
  }
  Json::Value data = media::BATCH_DATA();
  for (const auto& folder : folders) {
    try {
      const Json::Value rows = service.removeFolder(folder.asString());
      for (const auto& row : rows) {
        data[media::KEY_UPDATED_ROWS].append(row);
      }
    } catch (const std::exception&) {
      Json::Value failed;
      failed[media::KEY_FOLDER] = folder.asString();
      data[media::KEY_FAILED_ROWS].append(failed);
    }
  }
  data[media::KEY_UPDATED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_UPDATED_ROWS].size());
  data[media::KEY_FAILED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_FAILED_ROWS].size());
  data[media::KEY_SKIPPED_COUNT] = static_cast<Json::UInt64>(data[media::KEY_SKIPPED_ROWS].size());
  const auto response = http::Response::ok(data, media::MSG_BATCH_REMOVE_FOLDER_OK);
  logger.record(request, response, started);
  callback(response);
}

drogon::HttpResponsePtr MediaBatchController::zipResponse(
    const std::vector<std::pair<std::string, std::filesystem::path>>& files) {
  const std::filesystem::path archive = history.zip(files);
  return drogon::HttpResponse::newFileResponse(archive.string(), archive.filename().string());
}

void MediaBatchController::batchDownload(const drogon::HttpRequestPtr& request,
                                         std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const auto body = request->getJsonObject();
  Json::Value ids(Json::arrayValue);
  const bool hasIds = body && body->isMember(media::KEY_IDS) && (*body)[media::KEY_IDS].isArray();
  if (hasIds) {
    ids = (*body)[media::KEY_IDS];
  }
  drogon::HttpResponsePtr response;
  std::string errorText;
  try {
    std::vector<std::pair<std::string, std::filesystem::path>> files;
    std::set<std::string> used;
    for (const auto& id : ids) {
      const std::string mediaId = id.asString();
      const std::filesystem::path path = service.mediaId2Path(mediaId);
      const std::string base = path.filename().string();
      const std::string entry = used.contains(base) ? mediaId + "_" + base : base;
      used.insert(entry);
      files.emplace_back(entry, path);
    }
    response = zipResponse(files);
  } catch (const std::exception& error) {
    response = http::Response::error(drogon::k500InternalServerError, media::MSG_BATCH_DOWNLOAD_ERROR);
    errorText = error.what();
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void MediaBatchController::batchDownloadFolder(const drogon::HttpRequestPtr& request,
                                               std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const auto body = request->getJsonObject();
  Json::Value folders(Json::arrayValue);
  const bool hasFolders = body && body->isMember(media::KEY_FOLDERS) && (*body)[media::KEY_FOLDERS].isArray();
  if (hasFolders) {
    folders = (*body)[media::KEY_FOLDERS];
  }
  drogon::HttpResponsePtr response;
  std::string errorText;
  try {
    std::vector<std::pair<std::string, std::filesystem::path>> files;
    std::set<std::string> seen;
    for (const auto& folder : folders) {
      for (const auto& file : service.downloadFolder(folder.asString())) {
        const bool added = seen.insert(file.second.string()).second;
        if (added) {
          files.push_back(file);
        }
      }
    }
    response = zipResponse(files);
  } catch (const std::exception& error) {
    response = http::Response::error(drogon::k500InternalServerError, media::MSG_BATCH_DOWNLOAD_ERROR);
    errorText = error.what();
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void MediaBatchController::listHistory(const drogon::HttpRequestPtr& request,
                                       std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const std::string filename = request->getParameter(media::QUERY_FILENAME);
  drogon::HttpResponsePtr response;
  std::string errorText;
  try {
    const Json::Value data = history.list(filename);
    const bool missing = !filename.empty() && !data.isMember(filename);
    response = missing ? http::Response::error(drogon::k400BadRequest, media::MSG_HISTORY_NOT_FOUND)
                       : http::Response::ok(data, media::MSG_HISTORY_OK);
  } catch (const std::exception& error) {
    response = http::Response::error(drogon::k500InternalServerError, media::MSG_HISTORY_ERROR);
    errorText = error.what();
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void MediaBatchController::removeHistory(const drogon::HttpRequestPtr& request,
                                         std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  const std::string filename = request->getParameter(media::QUERY_FILENAME);
  drogon::HttpResponsePtr response;
  std::string errorText;
  try {
    const Json::Value data = history.remove(filename);
    const bool missing = !filename.empty() && !data.isMember(filename);
    response = missing ? http::Response::error(drogon::k400BadRequest, media::MSG_HISTORY_NOT_FOUND)
                       : http::Response::ok(Json::Value(Json::objectValue), media::MSG_HISTORY_REMOVE_OK);
  } catch (const std::exception& error) {
    response = http::Response::error(drogon::k500InternalServerError, media::MSG_HISTORY_REMOVE_ERROR);
    errorText = error.what();
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void MediaBatchController::enableAutoRemove(const drogon::HttpRequestPtr& request,
                                            std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  history.start();
  const auto response = http::Response::ok(Json::Value(Json::objectValue), media::MSG_AUTO_REMOVE_ENABLE_OK);
  logger.record(request, response, started);
  callback(response);
}

void MediaBatchController::disableAutoRemove(const drogon::HttpRequestPtr& request,
                                             std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  history.stop();
  const auto response = http::Response::ok(Json::Value(Json::objectValue), media::MSG_AUTO_REMOVE_DISABLE_OK);
  logger.record(request, response, started);
  callback(response);
}
