#pragma once

#include "constants/media_const.hpp"
#include "logger/media_logger.hpp"
#include "services/media_history_service.hpp"
#include "services/media_service.hpp"

#include <drogon/HttpController.h>

#include <filesystem>
#include <functional>
#include <utility>
#include <vector>

class MediaBatchController : public drogon::HttpController<MediaBatchController> {
 public:
  MediaBatchController();

  METHOD_LIST_BEGIN
  ADD_METHOD_TO(MediaBatchController::batchCreate, media::PATH_BATCH_CREATE, drogon::Post, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::batchUpload, media::PATH_BATCH_UPLOAD, drogon::Post, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::batchRemove, media::PATH_BATCH_REMOVE, drogon::Post, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::batchRemoveFolder, media::PATH_BATCH_REMOVE_FOLDER, drogon::Post, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::batchDownload, media::PATH_BATCH_DOWNLOAD, drogon::Post, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::batchDownloadFolder, media::PATH_BATCH_DOWNLOAD_FOLDER, drogon::Post, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::listHistory, media::PATH_HISTORY, drogon::Get, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::removeHistory, media::PATH_HISTORY, drogon::Delete, "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::enableAutoRemove, media::PATH_HISTORY_AUTO_REMOVE_ENABLE, drogon::Post,
                "AuthFilter");
  ADD_METHOD_TO(MediaBatchController::disableAutoRemove, media::PATH_HISTORY_AUTO_REMOVE_DISABLE, drogon::Post,
                "AuthFilter");
  METHOD_LIST_END

  void batchCreate(const drogon::HttpRequestPtr& request,
                   std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void batchUpload(const drogon::HttpRequestPtr& request,
                   std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void batchRemove(const drogon::HttpRequestPtr& request,
                   std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void batchRemoveFolder(const drogon::HttpRequestPtr& request,
                         std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void batchDownload(const drogon::HttpRequestPtr& request,
                     std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void batchDownloadFolder(const drogon::HttpRequestPtr& request,
                           std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void listHistory(const drogon::HttpRequestPtr& request,
                   std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void removeHistory(const drogon::HttpRequestPtr& request,
                     std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void enableAutoRemove(const drogon::HttpRequestPtr& request,
                        std::function<void(const drogon::HttpResponsePtr&)>&& callback);
  void disableAutoRemove(const drogon::HttpRequestPtr& request,
                         std::function<void(const drogon::HttpResponsePtr&)>&& callback);

 private:
  drogon::HttpResponsePtr zipResponse(const std::vector<std::pair<std::string, std::filesystem::path>>& files);

  MediaService service;
  MediaHistoryService history;
  MediaLogger logger;
};
