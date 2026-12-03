#include "controllers/stream_controller.hpp"

#include "constants/stream_const.hpp"
#include "db/database.hpp"
#include "ffmpeg/ffmpeg.hpp"
#include "controllers/utils/map_query_parser.hpp"
#include "mediamtx/mediamtx.hpp"
#include "response/response.hpp"
#include "logger/base_logger.hpp"

#include <drogon/MultiPart.h>

#include <chrono>
#include <exception>
#include <string>

StreamController::StreamController() : service(Database::client()) {}

void StreamController::list(
    const drogon::HttpRequestPtr& request,
    std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  try {
    const auto pageText = request->getParameter(stream::QUERY_PAGE);
    const auto pageSizeText = request->getParameter(stream::QUERY_PAGE_SIZE);
    const int page = pageText.empty() ? stream::DEFAULT_PAGE : std::stoi(pageText);
    const int pageSize = pageSizeText.empty() ? stream::DEFAULT_PAGE_SIZE : std::stoi(pageSizeText);
    const auto response = http::Response::ok(
                service.list(request->getParameter(stream::QUERY_GROUP_ID),
                             request->getParameter(stream::QUERY_STREAM_ID),
                             request->getParameter(stream::QUERY_SEARCH),
                             page,
                             pageSize),
                stream::MSG_LIST_OK);
    logger.record(request, response, started);
    callback(response);
  } catch (const std::exception& error) {
    const auto response = http::Response::error(drogon::k500InternalServerError, stream::MSG_LIST_ERROR);
    logger.record(request, response, started, error.what());
    callback(response);
  }
}

void StreamController::map(
    const drogon::HttpRequestPtr& request,
    std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  try {
    const auto columns = map_query_parser::columns(request->getParameter(stream::QUERY_COLUMNS), stream::MAP_COLUMNS);
    const auto response = http::Response::ok(service.map(columns), stream::MSG_MAP_OK);
    logger.record(request, response, started);
    callback(response);
  } catch (const std::exception& error) {
    const bool rejected = std::string(error.what()) == map_query_parser::ERR_COLUMNS;
    const auto response = http::Response::error(
        rejected ? drogon::k400BadRequest : drogon::k500InternalServerError,
        rejected ? map_query_parser::ERR_COLUMNS : stream::MSG_MAP_ERROR);
    logger.record(request, response, started, error.what());
    callback(response);
  }
}

drogon::Task<drogon::HttpResponsePtr> StreamController::create(drogon::HttpRequestPtr request) {
  const auto body = request->getJsonObject();
  const Json::Value payload = body ? *body : Json::Value(Json::objectValue);
  const Json::Value name = payload.get(stream::KEY_NAME, Json::Value());
  const Json::Value groupId = payload.get(stream::KEY_GROUP_ID, Json::Value());
  const Json::Value url = payload.get(stream::KEY_URL, Json::Value());
  const Json::Value mount = payload.get(stream::KEY_MOUNT, Json::Value());
  const Json::Value recording = payload.get(stream::KEY_RECORD, Json::Value());
  const Json::Value status = payload.get(stream::KEY_STATUS, Json::Value());
  const Json::Value width = payload.get(stream::KEY_WIDTH, Json::Value());
  const Json::Value height = payload.get(stream::KEY_HEIGHT, Json::Value());
  const Json::Value fps = payload.get(stream::KEY_FPS, Json::Value());
  const Json::Value probedAt = payload.get(stream::KEY_PROBED_AT, Json::Value());
  const auto started = std::chrono::steady_clock::now();
  drogon::HttpResponsePtr response =
      http::Response::error(drogon::k500InternalServerError, stream::MSG_CREATE_ERROR);
  std::string errorText;
  bool mounted = mount.isNull() || mount.asBool();
  const std::string pathName = name.isString() ? name.asString() : std::string();
  const std::string pathSource = url.isString() ? url.asString() : std::string();
  const bool recordFlag = recording.isBool() && recording.asBool();
  if (mounted) {
    mounted = co_await MediaMtx::replacePath(pathName, pathSource, recordFlag) == PathReplace::mounted;
  }
  if (mounted) {
    try {
      response = http::Response::ok(
          service.create(name, groupId, url, mount, recording, status, width, height, fps, probedAt),
          stream::MSG_CREATE_OK);
    } catch (const std::exception& error) {
      errorText = error.what();
    }
  }
  logger.record(request, response, started, errorText);
  co_return response;
}

drogon::Task<drogon::HttpResponsePtr> StreamController::update(drogon::HttpRequestPtr request,
                                                                      std::string stream_id) {
  const auto started = std::chrono::steady_clock::now();
  const auto body = request->getJsonObject();
  const Json::Value payload = body ? *body : Json::Value(Json::objectValue);
  const Json::Value name = payload.get(stream::KEY_NAME, Json::Value());
  const Json::Value groupId = payload.get(stream::KEY_GROUP_ID, Json::Value());
  const Json::Value url = payload.get(stream::KEY_URL, Json::Value());
  const Json::Value mount = payload.get(stream::KEY_MOUNT, Json::Value());
  Json::Value recording = payload.get(stream::KEY_RECORD, Json::Value());
  const Json::Value status = payload.get(stream::KEY_STATUS, Json::Value());
  const Json::Value width = payload.get(stream::KEY_WIDTH, Json::Value());
  const Json::Value height = payload.get(stream::KEY_HEIGHT, Json::Value());
  const Json::Value fps = payload.get(stream::KEY_FPS, Json::Value());
  const Json::Value probedAt = payload.get(stream::KEY_PROBED_AT, Json::Value());
  drogon::HttpResponsePtr response =
      http::Response::error(drogon::k500InternalServerError, stream::MSG_UPDATE_ERROR);
  std::string errorText;
  bool ready = false;
  std::string oldName;
  std::string nameText;
  std::string urlText;
  bool recordingFlag = false;
  bool mounted = false;
  bool rename = false;
  bool pathChanged = false;
  try {
    const Json::Value current = service.get(stream_id);
    oldName = current[stream::KEY_NAME].asString();
    nameText = name.isNull() ? oldName : name.asString();
    urlText = url.isNull() ? current[stream::KEY_URL].asString() : url.asString();
    mounted = mount.isNull() ? current[stream::KEY_MOUNT].asBool() : mount.asBool();
    recordingFlag = recording.isNull() ? current[stream::KEY_RECORD].asBool() : recording.asBool();
    if (!mounted) {
      recordingFlag = false;
      recording = false;
    }
    rename = nameText != oldName;
    pathChanged = rename || urlText != current[stream::KEY_URL].asString() ||
        recordingFlag != current[stream::KEY_RECORD].asBool();
    ready = true;
  } catch (const std::exception& error) {
    errorText = error.what();
  }
  const bool mountedNow = ready && co_await MediaMtx::getPath(oldName);
  const bool unmount = mountedNow && (!mounted || rename);
  const bool mountNow = mounted && (!mountedNow || pathChanged);
  bool removed = ready;
  if (unmount) {
    removed = co_await MediaMtx::deletePath(oldName);
  }
  if (removed && mountNow) {
    removed = co_await MediaMtx::replacePath(nameText, urlText, recordingFlag) == PathReplace::mounted;
  }
  if (removed) {
    try {
      response = http::Response::ok(service.update(stream_id,
                                                   name,
                                                   groupId,
                                                   url,
                                                   mount,
                                                   recording,
                                                   status,
                                                   width,
                                                   height,
                                                   fps,
                                                   probedAt),
                                    stream::MSG_UPDATE_OK);
    } catch (const std::exception& error) {
      errorText = error.what();
    }
  }
  logger.record(request, response, started, errorText);
  co_return response;
}

drogon::Task<drogon::HttpResponsePtr> StreamController::remove(drogon::HttpRequestPtr request,
                                                                      std::string stream_id) {
  const auto started = std::chrono::steady_clock::now();
  drogon::HttpResponsePtr response =
      http::Response::error(drogon::k500InternalServerError, stream::MSG_DELETE_ERROR);
  std::string errorText;
  bool ready = false;
  std::string name;
  try {
    name = service.get(stream_id)[stream::KEY_NAME].asString();
    ready = true;
  } catch (const std::exception& error) {
    errorText = error.what();
  }
  bool removed = ready;
  if (ready && co_await MediaMtx::getPath(name)) {
    removed = co_await MediaMtx::deletePath(name);
  }
  if (removed) {
    try {
      response = http::Response::ok(service.remove(stream_id), stream::MSG_DELETE_OK);
    } catch (const std::exception& error) {
      errorText = error.what();
    }
  }
  logger.record(request, response, started, errorText);
  co_return response;
}

drogon::Task<drogon::HttpResponsePtr> StreamController::probe(drogon::HttpRequestPtr request,
                                                                     std::string stream_id) {
  const auto started = std::chrono::steady_clock::now();
  drogon::HttpResponsePtr response =
      http::Response::error(drogon::k500InternalServerError, stream::MSG_PROBE_ERROR);
  std::string errorText;
  bool ready = false;
  std::string url;
  try {
    url = service.get(stream_id)[stream::KEY_URL].asString();
    ready = true;
  } catch (const std::exception& error) {
    errorText = error.what();
  }
  if (ready) {
    const ProbeResult probed = co_await Ffmpeg::rtspProbe(url);
    if (probed.accepted) {
      try {
        response = http::Response::ok(service.probe(stream_id,
                                                    probed.data[stream::KEY_STATUS],
                                                    probed.data[stream::KEY_WIDTH],
                                                    probed.data[stream::KEY_HEIGHT],
                                                    probed.data[stream::KEY_FPS],
                                                    probed.data[stream::KEY_PROBED_AT]),
                                      stream::MSG_PROBE_OK);
      } catch (const std::exception& error) {
        errorText = error.what();
      }
    }
  }
  logger.record(request, response, started, errorText);
  co_return response;
}

void StreamController::importCSV(
    const drogon::HttpRequestPtr& request,
    std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  drogon::MultiPartParser parser;
  const bool parsed = parser.parse(request) == 0;
  std::string fileContent;
  for (const auto& file : parser.getFiles()) {
    const bool matched = file.getItemName() == stream::FIELD_FILE;
    fileContent = matched ? std::string(file.fileData(), file.fileLength()) : fileContent;
  }
  drogon::HttpResponsePtr response = http::Response::error(drogon::k400BadRequest, stream::MSG_IMPORT_ERROR);
  std::string errorText;
  try {
    if (parsed && !fileContent.empty()) {
      response = http::Response::ok(service.importCSV(fileContent), stream::MSG_IMPORT_OK);
    }
  } catch (const std::exception& error) {
    const std::string reason = error.what();
    const bool rejected = reason == stream::ERR_CSV || reason == stream::ERR_GROUP_MISSING ||
        reason == stream::ERR_NAME_EXISTS || reason == stream::ERR_URL_EXISTS;
    response = http::Response::error(rejected ? drogon::k400BadRequest : drogon::k500InternalServerError,
                                     rejected ? reason.c_str() : stream::MSG_IMPORT_ERROR);
    errorText = reason;
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void StreamController::exportCSV(
    const drogon::HttpRequestPtr& request,
    std::function<void(const drogon::HttpResponsePtr&)>&& callback) {
  const auto started = std::chrono::steady_clock::now();
  drogon::HttpResponsePtr response =
      http::Response::error(drogon::k500InternalServerError, stream::MSG_EXPORT_ERROR);
  std::string errorText;
  try {
    const std::string csv = service.exportCSV();
    const std::string body = "--" + std::string(stream::MULTIPART_BOUNDARY) + "\r\n"
        "Content-Disposition: form-data; name=\"" + std::string(stream::FIELD_FILE) +
        "\"; filename=\"" + std::string(stream::EXPORT_FILENAME) + "\"\r\n"
        "Content-Type: text/csv\r\n\r\n" +
        csv + "\r\n--" + std::string(stream::MULTIPART_BOUNDARY) + "--\r\n";
    response = drogon::HttpResponse::newHttpResponse();
    response->setStatusCode(drogon::k200OK);
    response->setContentTypeString(stream::MULTIPART_CONTENT_TYPE);
    response->setBody(body);
  } catch (const std::exception& error) {
    errorText = error.what();
  }
  logger.record(request, response, started, errorText);
  callback(response);
}

void StreamController::get(
    const drogon::HttpRequestPtr& request,
    std::function<void(const drogon::HttpResponsePtr&)>&& callback,
    const std::string& stream_id) {
  const auto started = std::chrono::steady_clock::now();
  try {
    const auto response = http::Response::ok(service.get(stream_id), stream::MSG_GET_OK);
    logger.record(request, response, started);
    callback(response);
  } catch (const std::exception& error) {
    const auto response = http::Response::error(drogon::k500InternalServerError, stream::MSG_GET_ERROR);
    logger.record(request, response, started, error.what());
    callback(response);
  }
}
